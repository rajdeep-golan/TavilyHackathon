# Before You Sign — Demo Pack

**Seattle Claude Community × Tavily Build Day · Dec 12, 2026**

---

## 30-second opening pitch

> The City of Seattle published a report last December where a small business owner describes opening a shop here as — their words — **"a black hole."**
>
> The City counted it up: **63 steps and 16 forms** to open a restaurant. Six agencies, none of which talk to each other. And the City named the exact failure point: owners **sign the lease before they understand what the space will require.** By then they're paying rent on a room they legally cannot open.
>
> Seattle's own fix was to publish a guide. A static page. It still can't tell *you* which of those 63 steps apply to *your* business at *your* address.
>
> This does. It's called **Before You Sign.**

---

## The 2-minute demo

**0:00 — Set the frame** *(don't type; click a preset)*

> "Say I want to open a coffee shop with a small kitchen in West Seattle."

Click **Coffee shop · West Seattle** → **Check this space.**

**0:15 — Narrate the live pipeline** *(point at the progress list)*

> "Right now Claude has read that description and worked out what it legally *is* — food handling, a commercial kitchen, a change of occupancy. It's turned that into targeted searches, and Tavily is hitting seattle.gov, kingcounty.gov and wa.gov in parallel, then pulling those pages in full."

**0:45 — The verdict lands**

> "Here's what that space actually demands."

**0:55 — The payoff. Point at one red flag.**

> "This is the one that kills people. **Health plan review has to happen before construction, not after.** Owners build out the kitchen, then find out Public Health needed to approve the plans first — and they tear it out. That single line is months and tens of thousands of dollars."

**1:15 — The money column**

> "And this side is money back. **Seattle's B&O threshold went from $100,000 to $2 million in January.** The City says 90% of businesses that paid it no longer do. Most first-time owners are still budgeting for a tax they don't owe."

**1:35 — Prove it's real.** Click a citation.

> "Nothing here is hardcoded. Every line is cited. That page was retrieved **forty seconds ago** — and it has to be live, because Seattle's rules *changed in 2026*. B&O thresholds, the $4,000 licence rule, Executive Order 2026-04. A model answering from memory gets this wrong."

**1:50 — Close**

> "Seattle's answer to the black hole was a static guide. This is the version that knows your business and your address — and it runs while you can still walk away."

---

## How Claude and Tavily work together

Say it as a loop, not a list:

1. **Claude reasons about what the business *is*** — "coffee shop with a small kitchen" becomes a set of regulatory triggers: food handling, Type I hood, grease interceptor, change of occupancy.
2. **Those triggers become targeted Tavily queries**, scoped to official domains only.
3. **Tavily Search** finds the current official page per agency; **Tavily Extract** pulls each page in full, because snippets are too thin to ground a fee or a procedure.
4. **Claude reads the whole corpus and does the part retrieval cannot** — ordering the requirements by true dependency, flagging what's irreversible after signing, and attributing every claim to a source id.

> "Tavily makes it *true*. Claude makes it *ordered*. Neither one alone is the product."

---

## What makes it different

- **It runs at the only moment that matters** — pre-lease, while the decision is reversible. Every other tool engages after you've committed.
- **Cross-agency by design.** PermitFlow and PermitNow cover construction permits for contractors. This covers construction *and* licensing *and* tax *and* health *and* fire — the actual problem.
- **Dependency-ordered, not a checklist.** The ordering is the value; a list in the wrong order is what costs people months.
- **It admits what it doesn't know.** Unconfirmed items go in an "honest gaps" section rather than being invented. We never assert a parcel's zoning we can't verify.

---

## Technical architecture (20 seconds if asked)

> Next.js with a single server route. Claude plans the retrieval, Tavily fans out Search and Extract across official domains in parallel, Claude synthesises a Zod-validated report where every claim carries source ids. The route streams progress as NDJSON so you can watch it work. Stateless — no database, nothing stored, so it's current by construction. Both API keys are server-side only; the browser never sees one.

---

## Anticipated judge questions

**"How do you know the permit ordering is right?"**
> Claude is instructed to order by dependency and to cite the source for each step. Where the sources don't establish a dependency, it doesn't invent one — it goes in the gaps section. This is a first-draft map to take to a pre-application meeting, not a substitute for one.

**"Why not just ask Claude directly?"**
> Because it would be wrong. Seattle's B&O threshold moved to $2M in January 2026 and the licence exemption threshold is now $4,000. Those numbers only exist on seattle.gov. Getting them wrong costs a real person real money.

**"Isn't this just RAG?"**
> The retrieval is planned by reasoning about the specific business, not by embedding a question. And the output is a dependency graph with risk levels, not a summary.

**"What's next?"**
> Parcel-level zoning via the Seattle GIS API — right now we flag it as a verification task rather than assert it. And the agency allowlist is config, so another city is a config change, not a rewrite.

---

## Closing statement

> Seattle has a working group, an executive order and a published guide aimed at this problem. What it doesn't have is something that answers one person's actual question: *"I found a space — what will it take, and what will it cost?"*
>
> That's a two-minute answer now, instead of a year.

---

## Pre-demo checklist

- [ ] `npm run dev` running, `http://localhost:3000` loaded
- [ ] `.env.local` has both keys; `npm run build` passes
- [ ] Run the coffee shop preset **once** beforehand to warm DNS/API
- [ ] Browser zoom ~110%, console closed, notifications off
- [ ] Have one citation link ready to click
- [ ] Fallback: if live retrieval fails on stage, print/PDF of a completed report open in a second tab
