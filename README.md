# Before You Sign — Seattle

**Know every permit, agency and cost between you and opening day — before you sign the lease.**

Built for Seattle Claude Community × Tavily Build Day, 12 Dec 2026. Track: Main Street.

---

## The problem, in Seattle's own words

> *"Small business owners face a **'black hole'** of different regulatory agencies and unclear processes to open a new location in Seattle. **Too often, small business owners sign a lease with little understanding of all the requirements**… some small businesses end up spending **multiple years and hundreds of thousands of dollars just to open.**"*
> — [Seattle Innovation & Performance, Dec 2025](https://innovation-hub.seattle.gov/2025/12/20/small-business-support-demystifying-and-improving-small-business-permitting)

The City counts **63 steps and 16 forms** to open a restaurant here, across six agencies that don't talk to each other. Seattle's own fix was to publish a static guide — it still can't tell *you* which steps apply to *your* business at *your* address.

This does.

## What it does

Enter a business concept and a Seattle address. In ~90 seconds you get:

- **A verdict** — overall risk for this concept at this address
- **🚩 Before you sign** — what to resolve while the decision is still reversible
- **Money out / money back** — costs, and what you can claim or skip (e.g. Seattle's B&O threshold rose to $2M in Jan 2026, so most new businesses owe $0)
- **Your path** — requirements in true dependency order, with what blocks what
- **The agencies** — who has jurisdiction over you, and why
- **Ask your landlord** — questions to take into the negotiation
- **Honest gaps** — what the sources did not confirm, stated plainly rather than guessed

Every factual claim carries a citation to the official page it came from, with the retrieval timestamp.

## How Claude and Tavily work together

1. **Claude** reads the concept and infers what it legally *is* — food handling, Type I hood, grease interceptor, change of occupancy, ADA path-of-travel.
2. Those triggers become **targeted Tavily Search** queries, scoped to `seattle.gov`, `kingcounty.gov`, `dor.wa.gov`, `lni.wa.gov`, `business.wa.gov`.
3. **Tavily Extract** pulls each winning page in full — snippets are too thin to ground a fee or a procedure.
4. **Claude** reads the whole corpus and does what retrieval can't: orders requirements by real dependency, flags what's irreversible after signing, and attributes every claim to a source id.

Tavily makes it true. Claude makes it ordered.

**Why live retrieval is mandatory:** Seattle's rules materially changed in 2026 — the B&O threshold ($100k → $2M), the $4,000 licence exemption, Executive Order 2026-04, the PACT reforms. A model answering from training data gets these wrong, and wrong numbers here cost someone real money.

## Run it

```bash
npm install
cp .env.example .env.local   # add your two keys
npm run dev
```

```
ANTHROPIC_API_KEY=sk-ant-...
TAVILY_API_KEY=tvly-...
```

Both keys are read **only** inside `app/api/analyze/route.ts`. Neither is ever prefixed `NEXT_PUBLIC_`, bundled, logged, or sent to the browser.

## Architecture

```
app/page.tsx            intake + live progress + report
app/api/analyze/route.ts  server orchestrator, streams NDJSON  ← only place secrets are read
lib/claude.ts           planner pass + synthesizer pass
lib/tavily.ts           domain-scoped search/extract fan-out
lib/schema.ts           Zod report schema (single source of truth)
components/ReportView.tsx
docs/PRD.md             full product spec
docs/DEMO.md            pitch + 2-minute demo script
```

Stateless. No database, no auth, nothing persisted — so the output is current by construction.

## Verified

- Tavily Search, Extract, Map, Crawl and Research all exercised live before build
- In-app SDK path: 16 official URLs in 4.5s, 45,123 chars extracted
- End-to-end run: 9 official sources, 6 agencies, 7 steps, 3 flags — **zero hallucinated citation ids**
- `npm run build` passes

## Limits, stated honestly

- Not legal advice. A first-draft map to take into a pre-application meeting, not a substitute for one.
- We do **not** assert parcel zoning — without the GIS API we surface it as a critical verification task with the official lookup link.
- Fees the sources don't state are reported as *"Not confirmed in retrieved sources"* rather than invented.
