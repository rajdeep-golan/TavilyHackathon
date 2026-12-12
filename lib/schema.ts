import { z } from "zod";

/** A single retrieved official page. Claude may only cite ids that exist here. */
export const SourceSchema = z.object({
  id: z.string(),
  url: z.string(),
  title: z.string(),
  agency: z.string().optional(),
  retrievedAt: z.string(),
  mode: z.enum(["search", "extract", "map", "crawl"]),
  snippetOnly: z.boolean().default(false),
});
export type Source = z.infer<typeof SourceSchema>;

export const RiskLevel = z.enum(["critical", "high", "medium", "low"]);

export const AgencySchema = z.object({
  name: z.string(),
  shortName: z.string(),
  why: z.string().describe("Why this agency has jurisdiction over THIS business"),
  what: z.array(z.string()).describe("What they require"),
  url: z.string().optional(),
  sourceIds: z.array(z.string()).default([]),
});

export const StepSchema = z.object({
  order: z.number(),
  title: z.string(),
  agency: z.string(),
  detail: z.string(),
  dependsOn: z.array(z.number()).default([]).describe("order numbers that must finish first"),
  cost: z.string().describe("Fee or 'Not confirmed in retrieved sources'"),
  timeline: z.string(),
  beforeLease: z.boolean().describe("true if this should be resolved before signing"),
  applyUrl: z.string().optional().describe("Official URL where this step is actually started"),
  applyLabel: z.string().optional().describe("Button text, e.g. 'Apply on Seattle Services Portal'"),
  sourceIds: z.array(z.string()).default([]),
});

export const FlagSchema = z.object({
  level: RiskLevel,
  title: z.string(),
  what: z.string().describe("What the risk is, in plain language"),
  why: z.string().describe("Why it matters financially or to the timeline"),
  action: z.string().describe("What to do before signing"),
  sourceIds: z.array(z.string()).default([]),
});

export const MoneyItemSchema = z.object({
  label: z.string(),
  amount: z.string(),
  detail: z.string(),
  caveat: z.string().optional(),
  applyUrl: z.string().optional(),
  sourceIds: z.array(z.string()).default([]),
});

export const ReportSchema = z.object({
  businessSummary: z.string().describe("One line restating what they're opening, and where"),
  verdict: z.object({
    level: RiskLevel,
    headline: z.string(),
    summary: z.string(),
  }),
  triggers: z.array(z.string()).describe("Regulatory triggers this concept activates"),
  agencies: z.array(AgencySchema),
  steps: z.array(StepSchema),
  flags: z.array(FlagSchema).describe("Resolve before signing"),
  money: z.object({
    out: z.array(MoneyItemSchema).describe("Costs"),
    back: z.array(MoneyItemSchema).describe("Programs, exemptions and grants they can claim"),
    note: z.string().optional(),
  }),
  briefing: z
    .array(
      z.object({
        kicker: z.string().describe("2-4 word label, e.g. 'The verdict'"),
        title: z.string().describe("Big on-screen line, under 12 words"),
        spoken: z.string().describe("What the narrator says for this slide"),
        stat: z.string().optional().describe("One number or short phrase to show large"),
      })
    )
    .default([])
    .describe("Spoken slideshow briefing, 4-5 beats"),
  landlordQuestions: z.array(z.string()),
  unknowns: z.array(z.string()).describe("Things not confirmed in retrieved sources"),
});
export type Report = z.infer<typeof ReportSchema>;

/** Output of the parallel Neighborhood agent. */
export const NeighborhoodSchema = z.object({
  area: z.string().describe("Neighborhood / business district name"),
  summary: z.string(),
  competitors: z.array(z.object({ name: z.string(), note: z.string() })).default([]),
  signals: z.array(z.object({ label: z.string(), detail: z.string() })).default([]),
  resources: z.array(z.object({ name: z.string(), what: z.string(), url: z.string() })).default([]),
  sourceIds: z.array(z.string()).default([]),
});
export type Neighborhood = z.infer<typeof NeighborhoodSchema>;

export type ProgressEvent =
  | { type: "phase"; phase: string; detail?: string }
  | { type: "sources"; count: number }
  | { type: "neighborhood"; neighborhood: Neighborhood; sources: Source[] }
  | { type: "done"; report: Report; sources: Source[]; elapsedMs: number }
  | { type: "error"; message: string };
