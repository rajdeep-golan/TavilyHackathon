import { NextRequest } from "next/server";
import { planRetrieval, fallbackPlan, synthesizeReport, type Intake } from "@/lib/claude";
import { runRetrieval } from "@/lib/tavily";
import { runNeighborhoodAgent } from "@/lib/agents";
import type { ProgressEvent } from "@/lib/schema";

export const maxDuration = 300;

function line(ev: ProgressEvent): string {
  return JSON.stringify(ev) + "\n";
}

function friendlyError(err: unknown): string {
  const m = err instanceof Error ? err.message : String(err);
  if (m.includes("MISSING_TAVILY_API_KEY"))
    return "TAVILY_API_KEY is not set on the server. Add it to .env.local and restart.";
  if (m.includes("MISSING_ANTHROPIC_API_KEY"))
    return "ANTHROPIC_API_KEY is not set on the server. Add it to .env.local and restart.";
  if (/401|unauthor/i.test(m)) return "An API key was rejected. Check ANTHROPIC_API_KEY and TAVILY_API_KEY.";
  if (/429|rate/i.test(m)) return "Rate limited by an upstream API. Wait a moment and try again.";
  return `Analysis failed: ${m}`;
}

export async function POST(req: NextRequest) {
  let intake: Intake;
  try {
    const body = await req.json();
    intake = {
      concept: String(body.concept ?? "").slice(0, 600).trim(),
      address: String(body.address ?? "").slice(0, 300).trim(),
      remodel: Boolean(body.remodel),
    };
  } catch {
    return new Response(JSON.stringify({ error: "Invalid request body" }), { status: 400 });
  }

  if (!intake.concept || !intake.address) {
    return new Response(JSON.stringify({ error: "Describe the business and give an address." }), {
      status: 400,
    });
  }

  const started = Date.now();
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (ev: ProgressEvent) => controller.enqueue(encoder.encode(line(ev)));

      try {
        // ---- Pass 1: Claude plans the retrieval -------------------------
        send({ type: "phase", phase: "planning", detail: "Claude is classifying the business and planning retrieval" });

        let plan;
        try {
          plan = await planRetrieval(intake);
        } catch (err) {
          if (err instanceof Error && err.message === "MISSING_ANTHROPIC_API_KEY") throw err;
          // Planner hiccup only — retrieval can still proceed deterministically.
          plan = fallbackPlan(intake);
          send({ type: "phase", phase: "planning", detail: "Planner fallback engaged" });
        }

        send({
          type: "phase",
          phase: "planned",
          detail: `${plan.queries.length} targeted queries · triggers: ${plan.triggers.join(", ") || "general"}`,
        });

        // ---- Phase 2: Tavily retrieval ----------------------------------
        send({ type: "phase", phase: "searching", detail: "Two agents running in parallel: Permit Path + Neighborhood" });

        // Agent A (permits, official domains) and Agent B (neighborhood, open web)
        // run concurrently. Agent B is best-effort and never blocks the report.
        const neighborhoodPromise = runNeighborhoodAgent(intake.concept, intake.address, 100);

        const retrieval = await runRetrieval(plan.queries, (detail) =>
          send({ type: "phase", phase: "retrieving", detail })
        );

        if (retrieval.sources.length === 0) {
          send({
            type: "error",
            message:
              "No official sources came back for this query. Try a more specific business description or a different address.",
          });
          controller.close();
          return;
        }

        send({ type: "sources", count: retrieval.sources.length });

        // ---- Pass 3: Claude synthesis -----------------------------------
        send({
          type: "phase",
          phase: "synthesizing",
          detail: `Claude is reading ${retrieval.sources.length} official pages and ordering your requirements`,
        });

        const [report, hood] = await Promise.all([
          synthesizeReport(intake, plan, retrieval),
          neighborhoodPromise,
        ]);

        if (hood) {
          send({ type: "neighborhood", neighborhood: hood.neighborhood, sources: hood.sources });
        }

        send({
          type: "done",
          report,
          sources: retrieval.sources,
          elapsedMs: Date.now() - started,
        });
      } catch (err) {
        send({ type: "error", message: friendlyError(err) });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
