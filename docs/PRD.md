# Before You Sign — Product Requirements Document

**Seattle Claude Community × Tavily Build Day — December 12, 2026**
**Track:** B (Main Street), with heavy overlap into Track A (City Hall Decoded)
**Status:** Approved for implementation · Deadline 1:00 PM

---

## 1. Product name and one-line pitch

**Before You Sign**

> Tell us what you want to open and where. Before you sign the lease, we show you every agency, permit, and cost standing between you and opening day — pulled live from official sources, with citations.

---

## 2. Problem statement

Opening a physical small business in Seattle requires clearing a gauntlet of requirements spread across at least six independent agencies — SDCI, City Finance, Seattle Fire, Seattle Public Utilities, SDOT, Public Health – Seattle & King County, plus Washington State DOR and L&I. No agency owns the whole picture.

The failure mode is specific and expensive: **owners sign a lease before they understand what the space will require.** By the time they discover that their use isn't permitted in that zone, that a change of occupancy triggers full plan review, or that their kitchen needs a grease interceptor and a ventilation permit, they are already paying rent on a space they cannot open.

The City of Seattle has documented this in its own words:

> *"Small business owners face a 'black hole' of different regulatory agencies and unclear processes to open a new location in Seattle. **Too often, small business owners sign a lease with little understanding of all the requirements** to remodel a space for their needs. Requirements across agencies can add up such that some small businesses end up spending **multiple years and hundreds of thousands of dollars just to open.**"*
> — [Seattle Innovation & Performance, City Innovation Hub, Dec 20 2025](https://innovation-hub.seattle.gov/2025/12/20/small-business-support-demystifying-and-improving-small-business-permitting)

> *"One of the biggest hurdles business owners face is **knowing who they need to go to for what.** You might need a permit from the Seattle Fire Department for one thing, an inspection from Public Health – Seattle & King County for another, a construction permit from the Department of Construction and Inspections, and more. Historically, you had to visit multiple websites and offices to piece this puzzle together."*
> — [SDCI Building Connections, Feb 2 2026](https://buildingconnections.seattle.gov/2026/02/02/new-guide-to-opening-a-business-location-in-seattle)

This is the moment we target: **the week before the lease is signed.**

---

## 3. Target users

| User | Situation | What they need |
|---|---|---|
| **Primary** — first-time Seattle small business owner | Found a space, landlord wants an answer this week, has never permitted anything | A plain-language list of what applies to *them*, in order, with real costs |
| **Secondary** — existing owner opening a second location | Knows the drill generally, but this space/neighborhood is new | Change-of-use and zoning risk flags for this specific address |
| **Tertiary** — commercial broker / small business advocate | Advises owners pre-lease | A shareable, cited readiness report |

Explicitly *not* targeting: general contractors and developers (PermitFlow and PermitNow already serve them well).

---

## 4. Evidence the problem exists

All retrieved live via Tavily during research, 2026-12-12:

| Evidence | Source |
|---|---|
| **"63 steps and 16 forms"** to open a restaurant in Seattle (2022 Institute for Justice analysis, cited by the City) | [innovation-hub.seattle.gov](https://innovation-hub.seattle.gov/2025/12/20/small-business-support-demystifying-and-improving-small-business-permitting) |
| Restaurant net margins **fell from 4% to 1.5%** in 2024 — almost no cushion for permitting delay | same |
| Owners spend "**multiple years and hundreds of thousands of dollars just to open**" | same |
| "Knowing who they need to go to for what" named as the **single biggest hurdle** | [buildingconnections.seattle.gov](https://buildingconnections.seattle.gov/2026/02/02/new-guide-to-opening-a-business-location-in-seattle) |
| The City convened a cross-agency working group in 2025 **specifically** for this | innovation-hub.seattle.gov |
| "Multi-department coordination is one of the primary causes of delay, especially when different departments issue conflicting comments" | [permitplace.com](https://permitplace.com/city/seattle-wa-building-permits) |
| SDCI's own guidance: *"research the Land Use Code to determine if we allow your new use. **This is especially important before you sign a lease**"* | [seattle.gov/sdci](https://www.seattle.gov/sdci/permits/common-projects/property-and-building-use) |
| Mayoral Executive Order 2026-04 (Aug 19 2026) directs City Light, SDOT, Fire and SPU to designate coordination contacts — the City is actively reorganizing around this problem | [househackseattle.com](https://househackseattle.com/blog/what-adu-and-infill-buyers-need-to-know) |
| 2026 rule change: out-of-city license exemption threshold now **$4,000** Seattle-sourced gross | [seattle.gov Rule 5-002](https://www.seattle.gov/license-and-tax-administration/business-license-tax-certificates) |

The problem is not hypothetical, and it is not stale: the rules changed in 2026.

---

## 5. Existing alternatives and their limitations

| Alternative | What it does | Why it falls short |
|---|---|---|
| **Seattle's "Opening a Business Location" guide** (Feb 2026) | The City's own fix — consolidates cross-agency info into one page | **Static and one-size-fits-all.** It cannot tell *you* which of the 63 steps apply to a bakery at 4517 California Ave SW. Reading it is still homework. |
| **WA State Business Licensing Wizard** | State licensing questionnaire | State layer only. No Seattle construction, zoning, fire, or health. No address awareness. |
| **Seattle Services Portal** | Apply for and track permits | Transactional — assumes you already know what to apply for. It is the destination, not the map. |
| **PermitFlow / PermitNow.io / Giant Builders Navigator** | Construction permit due diligence | Built for contractors and construction permits. Ignores licensing, tax, health and fire layers. Paid, B2B, and triggered *after* the project is committed. |
| **Hiring a permit expediter** | A human does it | $2k–$10k+, and you pay it *after* signing the lease — too late to change the decision. |

**The gap:** nothing gives a prospective owner a *personalized, address-aware, cross-agency, freshly-cited* readiness report at the moment the decision is still reversible.

---

## 6. Proposed solution

A single-page web app. The user describes the business and the address. The app runs a live, parallel retrieval fan-out across official sources with Tavily, then uses Claude to reason over what it found and produce a structured **Opening Readiness Report**:

1. **Verdict banner** — overall risk level for this concept at this address, in one sentence.
2. **Agency map** — exactly which agencies have jurisdiction over *this* business, and why each one does.
3. **The path** — requirements in dependency order, showing what blocks what, with cost and timeline bands per step.
4. **🚩 Before you sign** — the specific risk flags to resolve *while you can still walk away* (zoning use, change of occupancy, grease interceptor, ADA path-of-travel triggers, ventilation, street use).
5. **Ask your landlord** — a generated question list to take into the negotiation.
6. **Sources** — every claim linked to the official page it came from, with the retrieval timestamp.

Every factual line carries a citation. Nothing is hardcoded.

---

## 7. Main user journey

```
Lands on page
  → sees one clear input: "What are you opening, and where?"
  → types: "A 1,400 sq ft coffee shop with a small kitchen"
            "4517 California Ave SW, Seattle, WA"
            [ ] I plan to remodel the space
  → clicks "Check this space"
  → watches live progress: Claude plans → Tavily searches 6 agencies in parallel
    → Tavily extracts the official pages → Claude synthesizes
  → report renders in ~35–50s
  → reads verdict, scans red flags, opens citations
  → prints / shares the report
```

One input. One button. One report.

---

## 8. Core features (MVP)

- **F1 — Concept intake.** Free-text business description + Seattle address + remodel checkbox. Three example presets for instant demo.
- **F2 — Claude retrieval planner.** Claude classifies the business into regulatory triggers (food handling, alcohol, assembly occupancy, change of use, hood/ventilation, street use, signage) and emits a targeted retrieval plan — which agencies matter and what to search for each.
- **F3 — Tavily live retrieval fan-out.** Parallel Search across official domains, Extract on the highest-value official pages, Map/Crawl to locate the right agency sections. Real results only.
- **F4 — Claude synthesis.** Structured JSON report: verdict, agencies, ordered steps with dependencies/cost/timeline, risk flags, landlord questions — each item citing source IDs.
- **F5 — Report UI.** Verdict banner, agency cards, dependency-ordered timeline, red-flag panel, landlord questions, source list with timestamps.
- **F6 — Streaming progress.** The retrieval pipeline is visible as it runs — this is also the proof to judges that Tavily and Claude are genuinely working.
- **F7 — Graceful degradation.** Partial retrieval still produces a report, clearly marked. API failure produces a readable error, never a blank screen.

---

## 9. Explicitly excluded from MVP

- User accounts, auth, saved reports, databases
- Real parcel/GIS zoning lookup via the Seattle GIS API (we surface zoning as a *verification task* with the official lookup link, rather than asserting a zone we cannot confirm — honest and faster)
- Payments, applications, or form submission
- Cities other than Seattle
- Mobile-native app
- Chat interface *(deliberate: a chatbot would weaken the product)*

---

## 10. How Claude is used

Claude is the reasoning layer, used twice, for things retrieval alone cannot do:

**Pass 1 — Planner (`claude-opus-5`, fast, small output).**
Input: the business description + address. Output: structured regulatory triggers and a retrieval plan. This is genuine reasoning — inferring from "coffee shop with a small kitchen" that this implies food establishment plan review, possible Type I hood, grease interceptor, occupancy classification, and a business license tax certificate.

**Pass 2 — Synthesizer (`claude-opus-5`, large context).**
Input: all retrieved official page content with source IDs. Output: the structured report. Claude must order steps by real dependency (you cannot pass health plan review before you have construction drawings; you cannot get a certificate of occupancy before final inspection), attribute every statement to a source ID, assign risk levels, and write the landlord questions. It is explicitly instructed to say "not confirmed in retrieved sources" rather than guess.

The report is ordered, attributed judgment — not a summary.

---

## 11. How Tavily is used

All four capabilities, each where it is genuinely the right tool:

| Capability | Use | Why this one |
|---|---|---|
| **Search** | Per-agency targeted queries, scoped with `include_domains` to `seattle.gov`, `kingcounty.gov`, `dor.wa.gov`, `lni.wa.gov`, `business.wa.gov` | Finds the *current* official page for each requirement. Rules changed in 2026 — a model's training data is not good enough. |
| **Extract** | Full clean text of the top official pages per agency (SDCI tip sheets, fee schedules, health plan-review pages) | Search snippets are too thin to ground cost and procedure claims. Extract gives Claude the actual regulation text. |
| **Map** | Enumerate `seattle.gov/sdci` and the City's business sections to discover the correct sub-pages | When we know the agency but not the page, Map beats guessing URLs. |
| **Crawl** | Pull the City's "Opening a Business Location" guide cluster as a grounding corpus | A multi-page guide is one coherent document; Crawl gets it whole. |
| **Research** | Deep cited synthesis for the neighborhood/market context section | Multi-source question that warrants Tavily's own research agent. |

Verified working before implementation (see §17).

---

## 12. Technical architecture

```
Next.js 15 (App Router) · TypeScript · Tailwind CSS
│
├── app/page.tsx                 Client UI — intake form + report render
├── app/api/analyze/route.ts     Server-only orchestrator (Edge-off, Node runtime)
│     │
│     ├─ 1. Claude plan      @anthropic-ai/sdk   → regulatory triggers + retrieval plan
│     ├─ 2. Tavily fan-out   @tavily/core        → search × N (parallel) + extract × M
│     ├─ 3. Claude synthesis @anthropic-ai/sdk   → structured report JSON
│     └─ 4. stream NDJSON progress events back to the client
│
├── lib/tavily.ts     Tavily client + official-domain allowlist
├── lib/claude.ts     Claude client + prompts
├── lib/schema.ts     Zod-validated report shape
└── components/       ReportView, AgencyCard, StepTimeline, RiskFlags, SourceList
```

**All API keys live server-side only.** The browser never sees a key; it only ever talks to `/api/analyze`.

---

## 13. Data flow

```
Browser ──POST {concept, address, remodel}──▶ /api/analyze
                                                │
                           Claude: classify + plan retrieval
                                                │
                     ┌──────────────────────────┴───────────────────┐
                     ▼  (parallel)                                  ▼
          Tavily Search × ~7 (domain-scoped)              Tavily Extract × ~6
                     └──────────────────────────┬───────────────────┘
                                                │
                         Build source corpus  [S1…Sn] with URLs + timestamps
                                                │
                           Claude: synthesize structured report
                                                │
Browser ◀──── NDJSON stream: {phase}… then {report, sources} ────┘
```

Stateless. No database. Each run is a fresh retrieval, so the report is current by construction.

---

## 14. UI/UX requirements

- **One primary action.** A single prominent "Check this space" button. No navigation, no tabs, no chat box.
- **Understandable in 5 seconds** by someone who has never seen it — the headline states the job.
- **Demo-safe presets.** Three one-click examples (coffee shop in West Seattle, food truck commissary in SODO, barbershop in Ballard) so a live demo never depends on typing.
- **Visible pipeline.** Progress states name the real tool calls ("Searching Public Health – Seattle & King County…", "Extracting SDCI Tip 102…"). This makes the Claude+Tavily integration legible to judges.
- **Risk-first hierarchy.** The verdict and red flags sit above the detailed path — the pre-lease decision is the point.
- **Citations always visible,** as numbered superscripts linking to the source list, each with its retrieval time.
- **Print-friendly** so an owner can take it to the landlord.
- Restrained, civic, trustworthy visual tone. Not a toy.

---

## 15. Error handling and fallback

| Failure | Behaviour |
|---|---|
| Tavily search returns nothing for one agency | That agency card renders as "No current official page retrieved — verify directly" with the agency's known landing URL. Report still ships. |
| Tavily extract fails on a URL | Fall back to the search snippet for that source; mark the source `snippet-only`. |
| Claude returns malformed JSON | One repair retry with the validation error fed back; then a readable error state. |
| Missing `ANTHROPIC_API_KEY` / `TAVILY_API_KEY` | `/api/analyze` returns a specific 500 naming the missing variable; UI shows a setup message rather than a crash. |
| Address outside Seattle | Claude flags it in the verdict; report notes jurisdiction may differ. |
| Whole-pipeline timeout | Partial report with an explicit "incomplete retrieval" banner. |

No silent failures, no fabricated content on failure.

---

## 16. Security

- `ANTHROPIC_API_KEY` and `TAVILY_API_KEY` are read **only** in server-side route handlers via `process.env`; never prefixed `NEXT_PUBLIC_`, never bundled, never logged.
- `.env.local` is gitignored; `.env.example` ships with placeholder names only.
- No secret is ever echoed to stdout, into the report, or into the client payload.
- No user data is persisted — addresses and concepts are processed in-memory for one request.
- Tavily domain allowlist constrains retrieval to official sources, which also limits prompt-injection surface.
- Retrieved web content is passed to Claude as clearly delimited data, with instructions to treat it as untrusted reference material.

---

## 17. Testing strategy

| Layer | Test |
|---|---|
| Tavily CLI | ✅ `search` (10 results), `extract` (34,411 chars from seattle.gov), `map` (21 URLs), `crawl` (21 pages), `research` (job accepted) — all verified live before coding |
| Tavily SDK in-app | One real request through `/api/analyze` and inspect the source corpus |
| Claude planner | Assert the coffee-shop input yields food-service + construction triggers |
| Claude synthesizer | Zod-validate the report; assert every claim's `sourceIds` resolve to real retrieved sources |
| End-to-end | Run all three demo presets start to finish in the browser, verify citations open to live official pages |
| Failure paths | Unset each key in turn; kill network mid-run; feed a non-Seattle address |

Each implementation phase is run and tested in the browser before the next begins.

---

## 18. Demo scenario

**Setup (10s).** "The City of Seattle says small business owners face a 'black hole' of agencies, and too often sign a lease before they understand what it will take to open. 63 steps. 16 forms. Here's the fix."

**Run (60s).** Click the West Seattle coffee shop preset → "Check this space." Narrate the live pipeline as Claude plans and Tavily fans out across six agencies. Report lands.

**Payoff (40s).** Point at the red flags: *"This is the one that kills people — change of use from retail to food service triggers a full SDCI plan review, and Public Health plan review has to happen before construction, not after."* Click a citation → live seattle.gov page. "Nothing here is hardcoded. This was retrieved 40 seconds ago."

**Close (10s).** "The City's answer was a static guide. This is the version that knows your business and your address — and it runs before you sign."

---

## 19. Implementation phases

| Phase | Deliverable | Gate |
|---|---|---|
| **P0** | Scaffold, deps, env wiring, `.env.example` | `npm run dev` serves |
| **P1** | `lib/tavily.ts` + a real search/extract round trip proven from the app | Real official URLs returned |
| **P2** | `lib/claude.ts` planner pass | Coffee shop → correct triggers |
| **P3** | `/api/analyze` full orchestration + Zod schema | Valid report JSON from a real run |
| **P4** | Report UI — verdict, agencies, steps, flags, sources | Renders a real report |
| **P5** | Streaming progress + presets | Pipeline visible live |
| **P6** | Polish, print styles, error states | All three presets pass |
| **P7** | Demo rehearsal + README | Timed under 2 minutes |

Ship order is strictly end-to-end first: a complete working journey before any extra feature.

---

## 20. Success criteria

**Must have by 1:00 PM**
- Runs live in a browser with real Tavily retrieval and real Claude reasoning
- All three presets produce a complete, cited report without error
- Every factual claim links to a live official source
- No secret is exposed client-side
- Demo completes in under 2 minutes

**Judging alignment**
- *Local impact* — targets a problem the City of Seattle itself has formally documented and funded a working group to fix
- *It works* — real end-to-end retrieval, no mocks
- *Real Claude + Tavily* — Claude does two distinct reasoning passes; Tavily Search, Extract, Map, Crawl and Research all used where each is genuinely right
- *Demo clarity* — one input, one button, one report, visible pipeline

**Post-hackathon value**
- Still useful tomorrow: stateless, current by construction, and extensible to any city by swapping the agency allowlist.

---

# ADDENDUM A — The Money Layer (added after deep-dive research, 2026-12-12)

Research pass on "where Seattle money is won or lost" produced two challenger ideas and one upgrade. The upgrade is adopted; the challengers are rejected with reasons.

## A.1 What the deep dive found (all live-retrieved, official)

| Finding | Amount | Source |
|---|---|---|
| **Seattle Shield B&O overhaul, effective Jan 1 2026** — B&O threshold raised **$100,000 → $2,000,000**, with a $2M standard deduction | **"90% of Seattle businesses paying B&O tax would no longer pay the tax or see tax reductions"** | [council.seattle.gov](https://council.seattle.gov/2025/06/25/mayor-harrell-and-councilmember-rinck-announce-proposal-to-reduce-taxes-for-small-businesses-and-raise-new-revenue-to-protect-essential-human-services-from-trump-threats) · [seattle.gov City Finance](https://www.seattle.gov/city-finance/business-taxes-and-licenses/business-taxes/seattle-shield-business-and-occupation-(bando)-tax-changes) |
| **Storefront Repair Fund** — open through Dec 2026 or until funds run out | **$5,000 per incident, up to 3 incidents/year** | [seattle.gov OED](https://seattle.gov/economic-development/grants-and-funding/back-to-business/storefront-repair-fund) |
| Small out-of-city license exemption, 2026 | $4,000 Seattle-sourced gross | [seattle.gov Rule 5-002](https://www.seattle.gov/license-and-tax-administration/business-license-tax-certificates) |
| Free SDCI small business permit coaching | 20-min expert sessions, $0 | [seattle.net services](https://seattle.net/services/permits-and-licenses) |
| STEP export voucher (WA Commerce) | up to $10,000/yr | [grantsights.com](https://grantsights.com/blog/washington-small-business-grants) |
| Utility Discount Program — expanded summer 2026 to 60% AMI | **$2,456/yr** saved (single-family), $1,444 (multifamily); **31,000+ newly eligible households** | [EPA SPU case study, Oct 2026](https://www.epa.gov/system/files/documents/2026-10/spu-case-study.pdf) · [council.seattle.gov](https://council.seattle.gov/2026/07/14/city-council-passes-strauss-proposal-to-dramatically-reduce-utility-costs-for-31000-low-income-households) |

## A.2 Challengers considered and rejected

**Challenger D — "Seattle Money Finder" (resident benefits).** Screens a household for UDP, senior/disabled property tax exemption, unclaimed property, tenant relocation assistance. Genuinely powerful: UDP now covers a single person earning up to **$66,000** — most of whom assume they earn too much.
*Rejected:* [Washington Connection's "See If I Qualify"](https://www.washingtonconnection.org) and [WA 211 Benefits Screening](https://search.wa211.org) already do household benefit screening. It also requires collecting income, age and household size — personal financial data we would rather not handle — and Claude's work degrades to eligibility matching rather than dependency reasoning. **Score 28/35.**

**Challenger E — "Seattle Shield Check" (business tax).** Tells a business whether it still owes B&O after the 2026 threshold change.
*Rejected as a standalone:* too thin — a single yes/no lookup, answered for most businesses by their next City Finance filing. **Score 24/35.** But its substance is excellent, so it is **absorbed into the product below.**

## A.3 Adopted upgrade — "What you'll pay" vs "What you can claim"

The report gains a **Money** section with two opposing columns:

- **Money out** — permit and license fees, plan review, timeline-to-revenue (existing scope).
- **Money back** — what this specific business can claim or skip, each cited and each with an eligibility caveat:
  - **B&O tax: almost certainly $0.** The threshold moved from $100k to $2M on Jan 1 2026. A new small business budgeting for Seattle B&O is budgeting for a tax it no longer owes.
  - **Storefront Repair Fund** — $5,000 × up to 3 incidents, while funds last.
  - **Free SDCI permit coaching** — the single highest-ROI step, and almost nobody knows it exists.
  - **License exemption** if under the $4,000 threshold.
  - State programs (STEP, Job Skills) where the business profile fits.

This keeps the product's unbeatable problem statement while answering the question every owner actually has: *what does this cost me, and what can I get back?*

**Why not switch to a pure money product:** Idea A's problem is documented by the City of Seattle in its own words, has the weakest incumbent competition, and gives Claude real dependency reasoning to do. Adding the money layer raises it to **34/35** — strictly better than either challenger standalone.

## A.4 Scope control

The money layer is **presentational and retrieval-driven**, not a new subsystem: two extra Tavily searches against City Finance and OED, and one extra section in the Claude synthesis schema. It must not delay the end-to-end journey; it ships in Phase 4 and is cut first if time runs short.
