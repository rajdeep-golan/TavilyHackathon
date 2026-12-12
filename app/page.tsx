"use client";

import { useRef, useState } from "react";
import ReportView from "@/components/ReportView";
import AdaFace from "@/components/AdaFace";
import VoiceIntake from "@/components/VoiceIntake";
import BriefingPlayer from "@/components/BriefingPlayer";
import { stopSpeaking } from "@/lib/speech";
import type { Neighborhood, ProgressEvent, Report, Source } from "@/lib/schema";

const PRESETS = [
  {
    label: "Coffee shop · West Seattle",
    concept: "A 1,400 sq ft coffee shop with a small kitchen for pastries and sandwiches, seating about 20 people",
    address: "4517 California Ave SW, Seattle, WA 98116",
    remodel: true,
  },
  {
    label: "Barbershop · Ballard",
    concept: "A four-chair barbershop and men's grooming studio in a former retail unit",
    address: "5419 Ballard Ave NW, Seattle, WA 98107",
    remodel: true,
  },
  {
    label: "Bakery commissary · SODO",
    concept: "A wholesale bakery commissary kitchen producing bread for farmers markets, no public seating",
    address: "3200 1st Ave S, Seattle, WA 98134",
    remodel: false,
  },
];

export default function Home() {
  const [concept, setConcept] = useState("");
  const [address, setAddress] = useState("");
  const [remodel, setRemodel] = useState(true);

  const [running, setRunning] = useState(false);
  const [phases, setPhases] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [sources, setSources] = useState<Source[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [hood, setHood] = useState<Neighborhood | null>(null);
  const [hoodSources, setHoodSources] = useState<Source[]>([]);
  const [speaking, setSpeaking] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [briefingOn, setBriefingOn] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  function applyPreset(p: (typeof PRESETS)[number]) {
    setConcept(p.concept);
    setAddress(p.address);
    setRemodel(p.remodel);
  }

  async function run(e?: React.FormEvent) {
    e?.preventDefault();
    if (!concept.trim() || !address.trim() || running) return;

    setRunning(true);
    setError(null);
    setReport(null);
    setSources([]);
    setPhases([]);
    setHood(null);
    setHoodSources([]);
    stopSpeaking();
    setSpeaking(false);
    setBriefingOn(false);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ concept, address, remodel }),
      });

      if (!res.ok || !res.body) {
        const msg = await res.text().catch(() => "");
        throw new Error(msg || `Request failed (${res.status})`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";

      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";

        for (const raw of lines) {
          if (!raw.trim()) continue;
          let ev: ProgressEvent;
          try {
            ev = JSON.parse(raw);
          } catch {
            continue;
          }

          if (ev.type === "phase" && ev.detail) {
            setPhases((p) => [...p, ev.detail!]);
          } else if (ev.type === "sources") {
            setPhases((p) => [...p, `Retrieved ${ev.count} official pages`]);
          } else if (ev.type === "neighborhood") {
            setHood(ev.neighborhood);
            setHoodSources(ev.sources);
            setPhases((p) => [...p, `Neighborhood agent finished — ${ev.neighborhood.area}`]);
          } else if (ev.type === "done") {
            setReport(ev.report);
            setSources(ev.sources);
            setElapsed(ev.elapsedMs);
            if (voiceOn && (ev.report.briefing?.length ?? 0) > 0) {
              setSpeaking(true);
              setBriefingOn(true);
            }
            setTimeout(
              () => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
              80
            );
          } else if (ev.type === "error") {
            setError(ev.message);
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setRunning(false);
    }
  }

  const ready = concept.trim().length > 0 && address.trim().length > 0;

  return (
    <main className="relative z-10 flex-1 w-full max-w-3xl mx-auto px-5 py-12 md:py-16">
      {/* Masthead */}
      <header className="no-print">
        <div className="flex items-center gap-3">
          <AdaFace mode="idle" size={40} />
          <p className="eyebrow text-accent">Seattle · before you sign the lease</p>
        </div>
        <h1 className="display text-4xl md:text-[3.25rem] leading-[1.05] mt-3">
          Know every permit, agency
          <br className="hidden md:block" /> and cost first.
        </h1>
        <p className="mt-4 text-ink-soft leading-relaxed max-w-xl">
          Seattle says opening a restaurant here takes{" "}
          <strong className="text-ink font-semibold">63 steps and 16 forms</strong> across six
          agencies — and that owners too often sign a lease before they understand any of it. Tell
          us what you want to open and where.
        </p>
      </header>

      {/* Intake */}
      <form
        onSubmit={run}
        className="no-print mt-8 rounded-xl border border-rule bg-paper-raised p-5 md:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
      >
        <div className="flex flex-wrap gap-2 mb-5">
          <span className="eyebrow text-ink-faint self-center mr-1">Try</span>
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => applyPreset(p)}
              disabled={running}
              className="text-xs px-3 py-1.5 rounded-full border border-rule hover:border-accent hover:text-accent transition-colors disabled:opacity-40"
            >
              {p.label}
            </button>
          ))}
        </div>

        <VoiceIntake
          concept={concept}
          address={address}
          running={running}
          speaking={speaking}
          onParsed={({ concept: c, address: a }) => {
            if (c) setConcept(c);
            if (a) setAddress(a);
          }}
          onConceptOnly={(t) => setConcept(t)}
        />

        <label className="block mt-4">
          <span className="eyebrow text-ink-faint">What are you opening?</span>
          <textarea
            value={concept}
            onChange={(e) => setConcept(e.target.value)}
            disabled={running}
            rows={2}
            placeholder="A 1,400 sq ft coffee shop with a small kitchen, seating about 20"
            className="mt-1.5 w-full resize-none rounded-lg border border-rule bg-paper px-3.5 py-2.5 text-[15px] outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 transition disabled:opacity-60"
          />
        </label>

        <label className="block mt-4">
          <span className="eyebrow text-ink-faint">Seattle address</span>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            disabled={running}
            placeholder="4517 California Ave SW, Seattle, WA 98116"
            className="mt-1.5 w-full rounded-lg border border-rule bg-paper px-3.5 py-2.5 text-[15px] outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 transition disabled:opacity-60"
          />
        </label>

        <label className="flex items-center gap-2.5 mt-4 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={remodel}
            onChange={(e) => setRemodel(e.target.checked)}
            disabled={running}
            className="w-4 h-4 accent-accent"
          />
          <span className="text-sm text-ink-soft">I plan to remodel or build out the space</span>
        </label>

        <button
          type="submit"
          disabled={!ready || running}
          className="mt-5 w-full rounded-lg bg-ink text-paper font-medium py-3 hover:bg-accent transition-colors disabled:opacity-30 disabled:hover:bg-ink"
        >
          {running ? "Checking this space…" : "Check this space"}
        </button>

        <label className="flex items-center justify-center gap-2 mt-3 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={voiceOn}
            onChange={(e) => {
              setVoiceOn(e.target.checked);
              if (!e.target.checked) { stopSpeaking(); setSpeaking(false); }
            }}
            className="w-3.5 h-3.5 accent-accent"
          />
          <span className="text-xs text-ink-soft">Play the spoken briefing when it&apos;s ready</span>
        </label>

        <p className="text-[11px] text-ink-faint mt-3 text-center">
          Live retrieval from seattle.gov, kingcounty.gov and wa.gov. Informational only — not legal
          advice.
        </p>
      </form>

      {/* Progress */}
      {running && (
        <div className="no-print mt-6 rounded-xl border border-rule bg-paper-raised p-5">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-accent dot" />
            <span className="eyebrow text-accent">Working</span>
          </div>
          <ol className="space-y-1.5">
            {phases.map((p, i) => (
              <li key={i} className="text-sm text-ink-soft flex gap-2.5 rise">
                <span className="text-accent shrink-0">
                  {i === phases.length - 1 ? "▸" : "✓"}
                </span>
                <span>{p}</span>
              </li>
            ))}
            {phases.length === 0 && (
              <li className="text-sm text-ink-faint">Starting…</li>
            )}
          </ol>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mt-6 rounded-xl border border-danger/30 bg-danger-soft p-5">
          <p className="eyebrow text-danger">Couldn&apos;t finish</p>
          <p className="text-sm text-ink mt-1.5 leading-relaxed">{error}</p>
          <button
            onClick={() => run()}
            className="no-print mt-3 text-sm font-medium text-danger hover:underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Report */}
      {report && (report.briefing?.length ?? 0) > 0 && (
        <div className="mt-8">
          <BriefingPlayer
            report={report}
            autoStart={briefingOn}
            onFinish={() => setSpeaking(false)}
          />
        </div>
      )}

      <div ref={resultRef} className="mt-10">
        {report && (
          <ReportView
            report={report}
            sources={sources}
            elapsedMs={elapsed}
            neighborhood={hood}
            hoodSources={hoodSources}
          />
        )}
      </div>

      {report && (
        <div className="no-print mt-10 flex gap-3">
          <button
            onClick={() => window.print()}
            className="rounded-lg border border-rule px-4 py-2 text-sm font-medium hover:border-accent hover:text-accent transition-colors"
          >
            Print / save as PDF
          </button>
          <button
            onClick={() => {
              setReport(null);
              setSources([]);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="rounded-lg border border-rule px-4 py-2 text-sm font-medium hover:border-accent hover:text-accent transition-colors"
          >
            Check another space
          </button>
        </div>
      )}

      <footer className="no-print mt-16 pt-6 border-t border-rule text-xs text-ink-faint leading-relaxed">
        Built for Seattle Claude Community × Tavily Build Day. Retrieval by Tavily; reasoning by
        Claude. Every claim links to the official page it came from. Verify anything that affects a
        financial decision with the issuing agency.
      </footer>
    </main>
  );
}
