# What every section does — demo crib sheet

Read this once before you present. Each entry says **what it is**, **why it earns its
place**, and **the line to say**.

---

## 1. The intake — Ada's welcome

**What** A greeting that types itself out, an avatar you can tap to talk to, and two
fields: what you're opening, and where.

**Why** The whole product rests on one claim: you should know this *before you sign*.
The intake asks for exactly the two facts that determine everything downstream — the
business type sets which regulations trigger, the address sets which jurisdictions apply.
Nothing else is asked, because nothing else changes the answer.

**Voice is doing real work here.** One spoken sentence — *"a fourteen hundred square foot
coffee shop with a small kitchen at 4517 California Avenue Southwest"* — goes to Claude,
which splits it into business and address and normalises the spoken form:
"Avenue Southwest" becomes "Ave SW", spoken numerals become digits, ", Seattle, WA" is
appended. It stops listening on its own 1.6 seconds after you stop talking.

> **Say:** "I'll just tell it what I want to open. Notice I never touched the address
> field — Claude pulled the address out of the same sentence and reformatted it."

---

## 2. The live pipeline

**What** A running list of what the system is actually doing, naming each real call.

**Why** This is the honesty layer, and judges notice it. It names the eight queries, the
triggers Claude identified, the number of pages being extracted, and the fact that two
agents are running at once. Nothing here is a fake progress bar — each line corresponds
to a tool call that is genuinely in flight.

> **Say:** "Everything scrolling past is a real call. Eight targeted searches, then full
> text extraction of the official pages — and two agents running in parallel."

---

## 3. The spoken briefing

**What** A five-slide narrated summary that plays itself, with Ada speaking each line.

**Why** A permit report is intimidating. Most people would bounce off a wall of
regulation. The briefing is the thirty-second version that makes someone willing to read
the rest — the verdict, the biggest risk, the money, the one thing to do before signing,
and a close.

**Claude writes this script as part of the report**, under constraints: second person,
contractions, 18–38 words a slide, and a banned-phrase list so it doesn't read like a
document. Slides advance when the narration finishes, so picture and voice stay locked.

> **Say:** "Claude wrote this script, not a template. It picks what matters most for
> *this* business and leads with it."

---

## 4. The verdict

**What** A risk level (low / medium / high), the headline judgement, a one-paragraph
summary, the source count, retrieval time, and the regulatory triggers as chips.

**Why** It's the answer to "should I sign this lease?" in one screen. The trigger chips
matter more than they look: they show *why* this business is complicated — Type I hood,
grease interceptor, change of occupancy, ADA path-of-travel. Claude inferred those from
the description; nobody typed them.

> **Say:** "These chips are the regulatory triggers Claude identified from one sentence.
> That's what drives every search that follows."

---

## 5. Tab: Before you sign

**What** The risk flags, most severe first, each with what it is, why it matters, and
what to do.

**Why** This is the tab that justifies the product name. The critical flag is almost
always zoning — and notice what it says: *no source confirms what zone this parcel is
in*. The system refuses to guess. A wrong zoning guess would be the single most expensive
error it could make, so it escalates the uncertainty instead of papering over it.

> **Say:** "It could have guessed the zoning. It doesn't. It tells you this is the thing
> that could strand you in a signed lease, and who to ask."

---

## 6. Tab: The numbers

**What** Two columns — money out, money back — each with a figure, detail and citation.

**Why** Most permit guidance tells you what to pay. This also tells you what to claim.
The B&O finding is the one to land on: Seattle raised the threshold from $100,000 to
$2 million from January 2026, so a new coffee shop owes **$0** — but still has to file.
Claimable items carry a "Claim this" link straight to the application.

Where a figure genuinely isn't published, it says **"Not confirmed in retrieved sources"**
rather than inventing one.

> **Say:** "Money back, not just money out. And where the City doesn't publish a number,
> it says so instead of making one up."

---

## 7. Tab: Your path

**What** The steps in dependency order, each with agency, cost, timeline, what blocks it,
and an **Apply** button to the real form.

**Why** The ordering is the insight. These steps are not listed by agency or by
convenience — they're ordered by what actually blocks what. Health plan review before
construction; construction permit issued before the Fire Marshal will test the hood;
all of it before the Certificate of Occupancy. Get the order wrong and you pay to rip out
finished work.

The Apply buttons turn the report from information into action — they point at the real
King County and Seattle application pages.

> **Say:** "Dependency order, not alphabetical. And every step ends in a button that
> takes you to the actual form."

---

## 8. Tab: This block

**What** The neighbourhood read — business district, nearby similar businesses, demand
signals, and local support organisations.

**Why** This is the **second agent**, and it's deliberately different: it searches the
*open web*, not just `.gov`, because competitors and foot traffic don't live on
seattle.gov. It runs **in parallel** with the permit agent, so it costs almost no extra
time, and it's best-effort — if it fails, the permit report still ships.

> **Say:** "Second agent, running at the same time, on the open web. The permit agent is
> restricted to official domains. This one can't be — competitors aren't on seattle.gov."

---

## 9. Tab: Agencies

**What** Every agency with jurisdiction, why it has power over this business, what it
requires, and a link to its site.

**Why** The City's own research says the single biggest hurdle is *"knowing who they need
to go to for what."* This tab is the direct answer to that sentence.

> **Say:** "Seattle's own report says the hardest part is knowing who to go to for what.
> This is that list, for this business."

---

## 10. Tab: Ask your landlord

**What** Specific questions to take into the lease negotiation.

**Why** It converts the report into leverage. These aren't generic — they come from this
building's actual risks. Does the space have a grease interceptor already? Who pays for
the hood? Is the lease contingent on permits?

> **Say:** "This is the page you take into the negotiation."

---

## 11. Tab: Gaps

**What** What the system could not establish.

**Why** **Do not skip this in the demo.** Most hackathon projects hide their limits.
Showing them is the strongest credibility signal you have — it proves the confident parts
are confident for a reason.

> **Say:** "Here's what it couldn't confirm. I'd rather show you this than have it
> invent a fee."

---

## 12. Tab: Sources

**What** Every page retrieved, with title, agency, URL and retrieval timestamp.

**Why** Every claim in the report carries a superscript citation that resolves to this
list. Click one and you land on the live government page. This is what separates the
product from a chatbot that sounds authoritative.

> **Say:** "Nine official sources, retrieved sixty seconds ago. Every number up there
> traces back to one of these."

---

## 13. Tab: Ask Ada

**What** A conversation that continues after the report, with the report as context and
Tavily as a tool Claude can call.

**Why** This is where it stops being a one-shot report and becomes something you'd keep
using. Two distinct behaviours:

1. **Progress updates.** Say *"I already have my business licence"* and it tells you what
   that unblocks — using your actual step numbering and dependency graph.
2. **New questions.** Ask something the report doesn't cover and **Claude decides to
   search**, runs a live Tavily query against official domains, and answers from what
   comes back. The UI shows which query it ran.

> **Say:** "The report isn't the end. I can tell it where I've got to, or ask something
> it didn't cover — and it goes and finds out. It just ran a live search for that."

---

## The architecture answer, in twenty seconds

> Claude plans the retrieval — it reads the business description and decides which
> regulatory triggers apply and what to search for. Tavily executes: eight targeted
> searches scoped to official domains, then full-text extraction of the best pages.
> Claude synthesises that corpus into a cited, dependency-ordered report. A second agent
> runs the neighbourhood read on the open web in parallel. Then Claude stays available
> with Tavily as a tool, so follow-up questions trigger fresh retrieval.
>
> Neither model nor search could do this alone. Search gives you ten links.
> Claude alone would hallucinate the fees.

## If a judge asks "what would you do next?"

Honest answers, in order:
1. **Cut the runtime.** ~100 seconds is too long. Split synthesis into parallel
   specialists writing sections concurrently.
2. **Parcel-level zoning.** The critical flag is always zoning, and it's always
   unconfirmed. Seattle publishes parcel data — wire it in and the biggest unknown closes.
3. **Save and track.** The report is a snapshot. Let someone save it and get told when a
   fee or threshold changes.
