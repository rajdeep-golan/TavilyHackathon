"use client";

import { useState } from "react";
import ChatPanel from "./ChatPanel";
import type { Neighborhood, Report, Source } from "@/lib/schema";

const LEVEL_STYLE: Record<string, { chip: string; bar: string; label: string }> = {
  critical: { chip: "bg-danger-soft text-danger", bar: "bg-danger", label: "Critical" },
  high: { chip: "bg-danger-soft text-danger", bar: "bg-danger", label: "High risk" },
  medium: { chip: "bg-warn-soft text-warn", bar: "bg-warn", label: "Worth checking" },
  low: { chip: "bg-accent-soft text-accent", bar: "bg-accent", label: "Low risk" },
};

function Cites({ ids, sources }: { ids: string[]; sources: Source[] }) {
  const valid = ids.filter((id) => sources.some((s) => s.id === id));
  if (valid.length === 0) return null;
  return (
    <span className="ml-1 whitespace-nowrap">
      {valid.map((id) => {
        const s = sources.find((x) => x.id === id)!;
        const n = sources.indexOf(s) + 1;
        return (
          <a
            key={id}
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            className="cite ml-0.5"
            title={s.title}
          >
            [{n}]
          </a>
        );
      })}
    </span>
  );
}

/** Defensive: the prompt demands a symbol, but never render a bare number. */
function money(a: string): string {
  const t = a.trim();
  if (!t) return t;
  if (/[$£€%]/.test(t)) return t;
  if (/^[0-9][0-9,]*(\.[0-9]+)?$/.test(t)) return `$${t}`;
  return t.replace(/(^|[\s(])([0-9][0-9,]*(?:\.[0-9]{2})?)\b/g, '$1$$$2');
}

function Section({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="page-break">
      <p className="eyebrow text-accent">{eyebrow}</p>
      <h2 className="display text-2xl md:text-3xl mt-1.5 mb-5">{title}</h2>
      {children}
    </section>
  );
}

type TabKey =
  | "flags" | "money" | "steps" | "hood" | "agencies" | "questions" | "gaps" | "sources";

function Panel({
  active,
  children,
}: {
  active: boolean;
  children: React.ReactNode;
}) {
  // Rendered always so printing captures every section; hidden unless active.
  return (
    <div className={active ? "rise" : "hidden print:block print:mt-12"}>{children}</div>
  );
}

export default function ReportView({
  report,
  sources,
  elapsedMs,
  neighborhood,
  hoodSources = [],
}: {
  report: Report;
  sources: Source[];
  elapsedMs: number;
  neighborhood?: Neighborhood | null;
  hoodSources?: Source[];
}) {
  const [tab, setTab] = useState<TabKey>("flags");
  const [asking, setAsking] = useState(false);

  const TABS: { key: TabKey; label: string; count?: number; danger?: boolean }[] = [
    { key: "flags", label: "Before you sign", count: report.flags.length,
      danger: report.flags.some((f) => f.level === "critical") },
    { key: "money", label: "The numbers", count: report.money.out.length + report.money.back.length },
    { key: "steps", label: "Your path", count: report.steps.length },
    ...(neighborhood ? [{ key: "hood" as TabKey, label: "This block" }] : []),
    { key: "agencies", label: "Agencies", count: report.agencies.length },
    { key: "questions", label: "Ask your landlord", count: report.landlordQuestions.length },
    ...(report.unknowns.length ? [{ key: "gaps" as TabKey, label: "Gaps", count: report.unknowns.length }] : []),
    { key: "sources", label: "Sources", count: sources.length },
  ];

  const v = LEVEL_STYLE[report.verdict.level] ?? LEVEL_STYLE.medium;
  const retrieved = sources[0]?.retrievedAt
    ? new Date(sources[0].retrievedAt).toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
      })
    : "";

  return (
    <article className="rise relative z-10">
      {/* Verdict */}
      <div className="rounded-xl border border-rule bg-paper-raised overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div className={`h-1 w-full ${v.bar}`} />
        <div className="p-6 md:p-8">
          <div className="flex items-center gap-3 flex-wrap">
            <span className={`eyebrow px-2 py-1 rounded ${v.chip}`}>{v.label}</span>
            <span className="text-xs text-ink-faint">
              {sources.length} official sources · retrieved {retrieved} · {(elapsedMs / 1000).toFixed(1)}s
            </span>
          </div>
          <h1 className="display text-2xl md:text-4xl mt-4 leading-[1.15]">
            {report.verdict.headline}
          </h1>
          <p className="mt-3 text-ink-soft leading-relaxed max-w-2xl">{report.verdict.summary}</p>
          <p className="mt-4 pt-4 border-t border-rule text-sm text-ink-faint">
            {report.businessSummary}
          </p>
          {report.triggers.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {report.triggers.map((t) => (
                <span
                  key={t}
                  className="text-[11px] px-2 py-0.5 rounded-full bg-accent-soft text-accent font-medium"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Ask Ada — promoted above the tabs, not buried in them */}
      <div className="no-print mt-6 rounded-xl border border-accent/30 bg-accent/[0.06] p-4 flex items-center gap-4 flex-wrap">
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-[15px] text-ink">Questions about any of this?</p>
          <p className="text-[13px] text-ink-soft mt-0.5">
            Ada has the whole report — and can search official sources for anything it
            doesn&apos;t cover.
          </p>
        </div>
        <button
          onClick={() => setAsking((v) => !v)}
          aria-expanded={asking}
          className={`shrink-0 rounded-lg px-5 py-2.5 text-sm font-medium transition-colors ${
            asking
              ? "bg-ink text-paper hover:opacity-90"
              : "bg-accent text-white hover:opacity-90"
          }`}
        >
          {asking ? "Hide chat" : "Ask Ada →"}
        </button>
      </div>

      {asking && (
        <div className="mt-3 rise">
          <ChatPanel report={report} sources={sources} />
        </div>
      )}

      {/* Section tabs */}
      <nav className="no-print sticky top-0 z-20 -mx-5 px-5 mt-6 pt-3 pb-3 bg-paper/92 backdrop-blur border-b border-rule">
        <div className="tabstrip flex gap-1.5 overflow-x-auto" role="tablist">
          {TABS.map((t) => {
            const on = tab === t.key;
            return (
              <button
                key={t.key}
                role="tab"
                aria-selected={on}
                onClick={() => setTab(t.key)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium border transition-colors ${
                  on
                    ? "bg-ink text-paper border-ink"
                    : "bg-paper-raised text-ink-soft border-rule hover:border-accent hover:text-accent"
                }`}
              >
                {t.danger && !on && (
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-danger mr-1.5 align-middle" />
                )}
                {t.label}
                {t.count !== undefined && (
                  <span className={`ml-1.5 tabular-nums ${on ? "text-paper/55" : "text-ink-faint"}`}>
                    {t.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      <div className="mt-8">

      {/* Flags */}
      <Panel active={tab === "flags"}>
      {report.flags.length > 0 && (
        <Section eyebrow="Resolve these first" title="Before you sign">
          <div className="space-y-3">
            {report.flags.map((f, i) => {
              const fs = LEVEL_STYLE[f.level] ?? LEVEL_STYLE.medium;
              return (
                <div
                  key={i}
                  className="rounded-lg border border-rule bg-paper-raised p-5 page-break"
                >
                  <div className="flex items-start gap-3">
                    <span className={`eyebrow px-2 py-1 rounded shrink-0 ${fs.chip}`}>
                      {fs.label}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-semibold leading-snug">{f.title}</h3>
                      <p className="text-sm text-ink-soft mt-1.5 leading-relaxed">
                        {f.what}
                        <Cites ids={f.sourceIds} sources={sources} />
                      </p>
                      <p className="text-sm text-ink-soft mt-1.5 leading-relaxed">
                        <span className="font-medium text-ink">Why it matters: </span>
                        {f.why}
                      </p>
                      <p className="text-sm mt-2.5 pt-2.5 border-t border-rule leading-relaxed">
                        <span className="font-medium text-accent">Do this: </span>
                        {f.action}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Section>
      )}
      </Panel>

      {/* Money */}
      <Panel active={tab === "money"}>
      {(report.money.out.length > 0 || report.money.back.length > 0) && (
        <Section eyebrow="The numbers" title="What you'll pay, what you can claim">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="rounded-lg border border-rule bg-paper-raised p-5">
              <p className="eyebrow text-ink-faint mb-3">Money out</p>
              <ul className="space-y-4">
                {report.money.out.map((m, i) => (
                  <li key={i} className="text-sm">
                    <div>
                      <span className="font-medium block">{m.label}</span>
                      <span
                        className={`block mt-0.5 ${
                          m.amount.length > 22
                            ? "text-xs text-ink-faint italic"
                            : "text-base font-semibold tabular-nums"
                        }`}
                      >
                        {money(m.amount)}
                      </span>
                    </div>
                    <p className="text-ink-soft mt-0.5 leading-relaxed">
                      {m.detail}
                      <Cites ids={m.sourceIds} sources={sources} />
                    </p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border border-gain/25 bg-gain-soft p-5">
              <p className="eyebrow text-gain mb-3">Money back</p>
              <ul className="space-y-4">
                {report.money.back.map((m, i) => (
                  <li key={i} className="text-sm">
                    <div>
                      <span className="font-medium block">{m.label}</span>
                      <span
                        className={`block mt-0.5 text-gain ${
                          m.amount.length > 22
                            ? "text-xs italic"
                            : "text-base font-semibold tabular-nums"
                        }`}
                      >
                        {money(m.amount)}
                      </span>
                    </div>
                    <p className="text-ink-soft mt-0.5 leading-relaxed">
                      {m.detail}
                      <Cites ids={m.sourceIds} sources={sources} />
                    </p>
                    {m.caveat && (
                      <p className="text-ink-faint text-xs mt-1 italic">{m.caveat}</p>
                    )}
                    {m.applyUrl && (
                      <a
                        href={m.applyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="no-print inline-block mt-1.5 text-xs font-medium text-gain hover:underline"
                      >
                        Claim this →
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {report.money.note && (
            <p className="text-xs text-ink-faint mt-3">{report.money.note}</p>
          )}
        </Section>
      )}
      </Panel>

      {/* Steps */}
      <Panel active={tab === "steps"}>
      <Section eyebrow="In dependency order" title="Your path to opening day">
        <ol className="relative">
          {report.steps.map((s, i) => (
            <li key={i} className="relative pl-11 pb-5 page-break">
              {i < report.steps.length - 1 && (
                <span className="absolute left-[15px] top-8 bottom-0 w-px bg-rule" aria-hidden />
              )}
              <span className="absolute left-0 top-0.5 w-8 h-8 rounded-full border border-rule bg-paper-raised grid place-items-center text-xs font-semibold tabular-nums">
                {s.order}
              </span>
              <div className="rounded-lg border border-rule bg-paper-raised p-4">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <h3 className="font-semibold leading-snug">{s.title}</h3>
                  {s.beforeLease && (
                    <span className="eyebrow px-2 py-0.5 rounded bg-danger-soft text-danger shrink-0">
                      Before lease
                    </span>
                  )}
                </div>
                <p className="text-xs text-ink-faint mt-0.5">{s.agency}</p>
                <p className="text-sm text-ink-soft mt-2 leading-relaxed">
                  {s.detail}
                  <Cites ids={s.sourceIds} sources={sources} />
                </p>
                <div className="flex gap-5 mt-3 pt-3 border-t border-rule text-xs flex-wrap">
                  <span>
                    <span className="text-ink-faint">Cost </span>
                    <span className="font-medium">{s.cost}</span>
                  </span>
                  <span>
                    <span className="text-ink-faint">Timeline </span>
                    <span className="font-medium">{s.timeline}</span>
                  </span>
                  {s.dependsOn.length > 0 && (
                    <span className="text-ink-faint">
                      Blocked until step {s.dependsOn.join(", ")}
                    </span>
                  )}
                </div>
                {s.applyUrl && (
                  <a
                    href={s.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="no-print inline-flex items-center gap-1.5 mt-3 rounded-md bg-accent text-white text-xs font-medium px-3 py-2 hover:opacity-90 transition-opacity"
                  >
                    {s.applyLabel ?? "Start this step"}
                    <span aria-hidden>→</span>
                  </a>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Section>
      </Panel>

      {/* Neighborhood agent */}
      <Panel active={tab === "hood"}>
      {neighborhood && (
        <Section eyebrow="Second agent · the open web" title={`Trading on this block — ${neighborhood.area}`}>
          <div className="rounded-lg border border-rule bg-paper-raised p-5">
            <p className="text-sm text-ink-soft leading-relaxed">{neighborhood.summary}</p>

            {neighborhood.signals.length > 0 && (
              <div className="grid sm:grid-cols-3 gap-3 mt-4">
                {neighborhood.signals.map((sg, i) => (
                  <div key={i} className="rounded-md border border-rule p-3">
                    <p className="eyebrow text-accent">{sg.label}</p>
                    <p className="text-sm text-ink-soft mt-1 leading-snug">{sg.detail}</p>
                  </div>
                ))}
              </div>
            )}

            {neighborhood.competitors.length > 0 && (
              <div className="mt-5 pt-4 border-t border-rule">
                <p className="eyebrow text-ink-faint mb-2">Similar businesses nearby</p>
                <ul className="space-y-1.5">
                  {neighborhood.competitors.map((c, i) => (
                    <li key={i} className="text-sm flex gap-2">
                      <span className="text-accent shrink-0">—</span>
                      <span>
                        <span className="font-medium">{c.name}</span>
                        <span className="text-ink-soft"> · {c.note}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {neighborhood.resources.length > 0 && (
              <div className="mt-5 pt-4 border-t border-rule">
                <p className="eyebrow text-ink-faint mb-2">Local support you can contact</p>
                <ul className="space-y-1.5">
                  {neighborhood.resources.map((r, i) => (
                    <li key={i} className="text-sm">
                      <a href={r.url} target="_blank" rel="noopener noreferrer" className="font-medium text-accent hover:underline">
                        {r.name}
                      </a>
                      <span className="text-ink-soft"> · {r.what}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {hoodSources.length > 0 && (
              <p className="text-[11px] text-ink-faint mt-4 pt-3 border-t border-rule">
                Retrieved from {hoodSources.length} open-web sources by the Neighborhood agent, running in parallel with the Permit Path agent.
              </p>
            )}
          </div>
        </Section>
      )}
      </Panel>

      {/* Agencies */}
      <Panel active={tab === "agencies"}>
      <Section eyebrow="Who has power over you" title="The agencies involved">
        <div className="grid md:grid-cols-2 gap-3">
          {report.agencies.map((a, i) => (
            <div key={i} className="rounded-lg border border-rule bg-paper-raised p-5 page-break">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-semibold">{a.shortName}</h3>
                  <p className="text-xs text-ink-faint">{a.name}</p>
                </div>
                {a.url && (
                  <a
                    href={a.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 text-xs font-medium text-accent border border-accent/35 rounded-full px-2.5 py-1 hover:bg-accent hover:text-white transition-colors"
                  >
                    Website
                  </a>
                )}
              </div>
              <p className="text-sm text-ink-soft mt-2 leading-relaxed">
                {a.why}
                <Cites ids={a.sourceIds} sources={sources} />
              </p>
              <ul className="mt-3 space-y-1">
                {a.what.map((w, j) => (
                  <li key={j} className="text-sm text-ink-soft flex gap-2">
                    <span className="text-accent mt-0.5 shrink-0">—</span>
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>
      </Panel>

      {/* Landlord questions */}
      <Panel active={tab === "questions"}>
      {report.landlordQuestions.length > 0 && (
        <Section eyebrow="Take this to the negotiation" title="Ask your landlord">
          <ol className="rounded-lg border border-rule bg-paper-raised divide-y divide-rule overflow-hidden">
            {report.landlordQuestions.map((q, i) => (
              <li key={i} className="flex gap-3 p-4 text-sm">
                <span className="text-ink-faint tabular-nums shrink-0">{i + 1}.</span>
                <span>{q}</span>
              </li>
            ))}
          </ol>
        </Section>
      )}
      </Panel>

      {/* Unknowns */}
      <Panel active={tab === "gaps"}>
      {report.unknowns.length > 0 && (
        <Section eyebrow="Honest gaps" title="Not confirmed in retrieved sources">
          <ul className="rounded-lg border border-warn/25 bg-warn-soft p-5 space-y-2">
            {report.unknowns.map((u, i) => (
              <li key={i} className="text-sm text-ink-soft flex gap-2">
                <span className="text-warn shrink-0">?</span>
                <span>{u}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}
      </Panel>

      {/* Sources */}
      <Panel active={tab === "sources"}>
      <Section eyebrow="Everything above is cited" title="Sources">
        <ol className="space-y-2">
          {sources.map((s, i) => (
            <li key={s.id} className="text-sm flex gap-3">
              <span className="text-ink-faint tabular-nums shrink-0 w-6">[{i + 1}]</span>
              <span className="min-w-0">
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline break-words font-medium"
                >
                  {s.title}
                </a>
                <span className="block text-xs text-ink-faint mt-0.5 break-all">
                  {s.agency} · {s.url}
                  {s.snippetOnly && " · snippet only"}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </Section>
      </Panel>

      </div>
    </article>
  );
}
