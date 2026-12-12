import { NextRequest } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { tavily } from "@tavily/core";
import { OFFICIAL_DOMAINS } from "@/lib/tavily";
import type { Report, Source } from "@/lib/schema";

export const maxDuration = 120;

const MODEL = "claude-opus-5";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const TOOLS: Anthropic.Tool[] = [
  {
    name: "search_official_sources",
    description:
      "Search current Seattle, King County and Washington State official websites for information not already in the report. Use this whenever the answer depends on a fee, deadline, form, rule or programme that the existing report does not state. Do not use it for questions the report already answers.",
    input_schema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "A specific search query, phrased like an official page title.",
        },
      },
      required: ["query"],
    },
  },
];

function contextBlock(report: Report, sources: Source[]): string {
  const steps = report.steps
    .map(
      (s) =>
        `  ${s.order}. ${s.title} (${s.agency}) — cost ${s.cost}, timeline ${s.timeline}${
          s.dependsOn.length ? `, blocked until ${s.dependsOn.join(", ")}` : ""
        }${s.applyUrl ? `, apply: ${s.applyUrl}` : ""}`
    )
    .join("\n");
  const flags = report.flags
    .map((f) => `  [${f.level}] ${f.title} — ${f.what} Action: ${f.action}`)
    .join("\n");
  const money = [
    ...report.money.out.map((m) => `  OUT ${m.label}: ${m.amount} — ${m.detail}`),
    ...report.money.back.map((m) => `  BACK ${m.label}: ${m.amount} — ${m.detail}`),
  ].join("\n");
  const agencies = report.agencies
    .map((a) => `  ${a.shortName} (${a.name})${a.url ? ` — ${a.url}` : ""}: ${a.why}`)
    .join("\n");
  const src = sources.map((s, i) => `  [${i + 1}] ${s.title} — ${s.url}`).join("\n");

  return `BUSINESS: ${report.businessSummary}
VERDICT (${report.verdict.level}): ${report.verdict.headline}
${report.verdict.summary}

TRIGGERS: ${report.triggers.join(", ")}

STEPS:
${steps}

RISK FLAGS:
${flags}

MONEY:
${money}

AGENCIES:
${agencies}

OPEN QUESTIONS THE REPORT COULD NOT ANSWER:
${report.unknowns.map((u) => `  - ${u}`).join("\n")}

SOURCES ALREADY RETRIEVED:
${src}`;
}

const SYSTEM = `You are Ada, a Seattle permitting advisor. You have just produced a pre-lease readiness report for one specific business at one specific address, and the owner is now asking you follow-up questions.

How to answer:
- Talk like a sharp, warm human advisor. Short paragraphs. Contractions. Address them as "you".
- Lead with the answer. No preamble, no restating their question, no "great question".
- Be specific to THEIR business and address. You have the full report below — use it.
- Every monetary figure carries a currency symbol: "$1,200", "$0", "$75-$250".
- When they tell you about progress ("I got the business licence"), acknowledge it briefly, then tell them what is now unblocked and what the next real step is.
- If something is genuinely not established, say so plainly and say how to find out. Never invent a fee, a deadline or a rule.
- If the answer needs current information you do not have, call search_official_sources first, then answer from what comes back and name the source.
- Keep answers under 180 words unless they ask for detail. Use a short markdown list only when listing steps or options.
- Never claim to be a lawyer. If they ask for a legal opinion, give the practical answer and suggest who to confirm it with.`;

async function runTavily(query: string): Promise<string> {
  const key = process.env.TAVILY_API_KEY;
  if (!key) return "Search unavailable: TAVILY_API_KEY is not configured.";
  try {
    const tvly = tavily({ apiKey: key });
    const res = await tvly.search(query, {
      includeDomains: OFFICIAL_DOMAINS,
      maxResults: 4,
      searchDepth: "advanced",
    });
    const rs = res.results ?? [];
    if (rs.length === 0) return "No official pages matched that query.";
    return rs
      .map((r, i) => `[${i + 1}] ${r.title}\nURL: ${r.url}\n${(r.content ?? "").slice(0, 1400)}`)
      .join("\n\n");
  } catch (e) {
    return `Search failed: ${e instanceof Error ? e.message : "unknown error"}`;
  }
}

export async function POST(req: NextRequest) {
  let body: { messages?: ChatMessage[]; report?: Report; sources?: Source[] };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid body" }, { status: 400 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return Response.json({ error: "ANTHROPIC_API_KEY is not set." }, { status: 500 });
  if (!body.report) return Response.json({ error: "No report context." }, { status: 400 });

  const history = (body.messages ?? []).slice(-12);
  const anthropic = new Anthropic({ apiKey });
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (o: unknown) =>
        controller.enqueue(encoder.encode(JSON.stringify(o) + "\n"));

      try {
        const convo: Anthropic.MessageParam[] = [
          {
            role: "user",
            content: `Here is the report you produced. Treat it as your own prior work.\n\n${contextBlock(
              body.report!,
              body.sources ?? []
            )}`,
          },
          { role: "assistant", content: "Understood — I have the full picture. What would you like to know?" },
          ...history.map((m) => ({ role: m.role, content: m.content })),
        ];

        // Agentic loop: Claude may call Tavily, read the result, then answer.
        for (let turn = 0; turn < 3; turn++) {
          const msg = await anthropic.messages.create({
            model: MODEL,
            max_tokens: 1400,
            system: SYSTEM,
            tools: TOOLS,
            messages: convo,
          });

          const toolUses = msg.content.filter(
            (b): b is Anthropic.ToolUseBlock => b.type === "tool_use"
          );
          const text = msg.content
            .filter((b): b is Anthropic.TextBlock => b.type === "text")
            .map((b) => b.text)
            .join("");

          if (toolUses.length > 0) {
            for (const tu of toolUses) {
              const q = String((tu.input as { query?: string })?.query ?? "");
              send({ type: "tool", query: q });
            }
            const results: Anthropic.ToolResultBlockParam[] = [];
            for (const tu of toolUses) {
              const q = String((tu.input as { query?: string })?.query ?? "");
              results.push({
                type: "tool_result",
                tool_use_id: tu.id,
                content: await runTavily(q),
              });
            }
            convo.push({ role: "assistant", content: msg.content });
            convo.push({ role: "user", content: results });
            continue;
          }

          send({ type: "answer", text });
          break;
        }
      } catch (err) {
        send({
          type: "error",
          message: err instanceof Error ? err.message : "Chat failed.",
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
