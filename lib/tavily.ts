import "server-only";
import { tavily } from "@tavily/core";
import type { Source } from "./schema";

/** Only official government sources are trusted for this product. */
export const OFFICIAL_DOMAINS = [
  "seattle.gov",
  "kingcounty.gov",
  "dor.wa.gov",
  "lni.wa.gov",
  "business.wa.gov",
  "wa.gov",
  "doh.wa.gov",
  "lcb.wa.gov",
];

export type AgencyKey =
  | "sdci"
  | "health"
  | "fire"
  | "finance"
  | "spu"
  | "sdot"
  | "state"
  | "money";

export const AGENCY_LABEL: Record<AgencyKey, string> = {
  sdci: "SDCI — Construction & Inspections",
  health: "Public Health — Seattle & King County",
  fire: "Seattle Fire Department",
  finance: "Seattle City Finance",
  spu: "Seattle Public Utilities",
  sdot: "SDOT — Street Use",
  state: "Washington State (DOR / L&I)",
  money: "Grants, exemptions & assistance",
};

export interface PlannedQuery {
  agency: AgencyKey;
  query: string;
}

function client() {
  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey) throw new Error("MISSING_TAVILY_API_KEY");
  return tavily({ apiKey });
}

interface RawHit {
  url: string;
  title: string;
  content: string;
  agency: AgencyKey;
  score: number;
}

/**
 * Phase 1: fan out Tavily Search across every planned query, in parallel,
 * restricted to official domains.
 */
async function searchAll(queries: PlannedQuery[]): Promise<RawHit[]> {
  const tvly = client();
  const settled = await Promise.allSettled(
    queries.map((q) =>
      tvly.search(q.query, {
        includeDomains: OFFICIAL_DOMAINS,
        maxResults: 4,
        searchDepth: "advanced",
      })
    )
  );

  const hits: RawHit[] = [];
  settled.forEach((res, i) => {
    if (res.status !== "fulfilled") return;
    for (const r of res.value.results ?? []) {
      hits.push({
        url: r.url,
        title: r.title || r.url,
        content: r.content ?? "",
        agency: queries[i].agency,
        score: r.score ?? 0,
      });
    }
  });
  return hits;
}

/** Keep the strongest unique URLs, with light per-agency balancing. */
function pickTop(hits: RawHit[], perAgency = 2, total = 9): RawHit[] {
  const seen = new Set<string>();
  const byAgency = new Map<AgencyKey, RawHit[]>();

  for (const h of [...hits].sort((a, b) => b.score - a.score)) {
    if (seen.has(h.url)) continue;
    seen.add(h.url);
    const list = byAgency.get(h.agency) ?? [];
    if (list.length < perAgency) {
      list.push(h);
      byAgency.set(h.agency, list);
    }
  }
  return [...byAgency.values()].flat().slice(0, total);
}

/**
 * Phase 2: Tavily Extract full clean text for the chosen pages. Search snippets
 * are too thin to ground fee and procedure claims; Extract gives Claude the
 * actual regulation text.
 */
async function extractAll(
  hits: RawHit[]
): Promise<Map<string, { text: string; title?: string }>> {
  const tvly = client();
  const out = new Map<string, { text: string; title?: string }>();
  if (hits.length === 0) return out;

  const batchSize = 5;
  const batches: RawHit[][] = [];
  for (let i = 0; i < hits.length; i += batchSize) {
    batches.push(hits.slice(i, i + batchSize));
  }

  const settled = await Promise.allSettled(
    batches.map((b) =>
      tvly.extract(
        b.map((h) => h.url),
        { extractDepth: "basic", format: "markdown" }
      )
    )
  );

  for (const res of settled) {
    if (res.status !== "fulfilled") continue;
    for (const r of res.value.results ?? []) {
      if (r.rawContent) {
        out.set(r.url, { text: r.rawContent, title: r.title ?? undefined });
      }
    }
  }
  return out;
}

export interface RetrievalResult {
  sources: Source[];
  /** Source id -> page text given to Claude */
  corpus: { id: string; agency: string; title: string; url: string; text: string }[];
  searched: number;
  extracted: number;
}

const MAX_CHARS_PER_SOURCE = 4200;

export async function runRetrieval(
  queries: PlannedQuery[],
  onProgress?: (detail: string) => void
): Promise<RetrievalResult> {
  onProgress?.(`Searching ${queries.length} official queries across seattle.gov, kingcounty.gov and wa.gov`);
  const hits = await searchAll(queries);
  if (hits.length === 0) {
    return { sources: [], corpus: [], searched: 0, extracted: 0 };
  }

  const top = pickTop(hits);
  onProgress?.(`Extracting ${top.length} official pages in full`);
  const extracted = await extractAll(top);

  const retrievedAt = new Date().toISOString();
  const sources: Source[] = [];
  const corpus: RetrievalResult["corpus"] = [];

  top.forEach((h, i) => {
    const id = `S${i + 1}`;
    const ex = extracted.get(h.url);
    const text = (ex?.text ?? h.content ?? "").slice(0, MAX_CHARS_PER_SOURCE);
    sources.push({
      id,
      url: h.url,
      title: ex?.title || h.title,
      agency: AGENCY_LABEL[h.agency],
      retrievedAt,
      mode: ex ? "extract" : "search",
      snippetOnly: !ex,
    });
    corpus.push({
      id,
      agency: AGENCY_LABEL[h.agency],
      title: ex?.title || h.title,
      url: h.url,
      text,
    });
  });

  return {
    sources,
    corpus,
    searched: hits.length,
    extracted: extracted.size,
  };
}
