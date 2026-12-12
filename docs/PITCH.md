# Before You Sign — the 1:50 stage script

**Hard limit 1 minute 50 seconds.** Everything below is timed at ~155 words a minute.
Total spoken words: **~285**. If you are over, cut from Act 2, never from Act 3.

---

## Pre-flight — do this before you walk up

| | |
|---|---|
| **Tab A** | **https://before-you-sign-ten.vercel.app** — empty form, ready to type. This is the tab you *start* on stage. Demo the deployed one, not localhost: a live URL is worth saying out loud. |
| **Tab B** | Same URL, with a **finished report** for `1420 3rd Ave` — run it 5 minutes before you present. This is the tab you *show*. |
| **Tab C** | The deck, already on slide 1, in Present mode. |
| Fallback | Print Tab B to PDF and keep it open. If the app dies, you present the PDF and say so. |

A full run is **~128 seconds** — longer than your whole pitch. That is *why* Tab B exists.
**Say so on stage.** It costs you four words and buys you all your credibility back.

Order of windows: **Tab A → Tab C (deck) → Tab B**.

If a judge asks where it runs: *"It's deployed. Vercel free tier, 300-second functions, both API keys server-side only. You can open it on your phone right now."*

---

## ACT 1 · 0:00–0:25 · The hook

> Stand at **Tab A**. Say this in character — fast, excited, like you are talking to a mate.

> **"Dude. I found the space. Fourteen-twenty Third Avenue. I'm doing coffee — and my mum's samosas and chai. Landlord wants an answer by Friday."**

> Now drop the voice completely. Change your posture. This shift is the whole opening.

> **"Everyone in this room knows someone who said that. And then signed."**
>
> **"This takes about two minutes to run, which is longer than my pitch — so I'll start it now, and come back to one I ran before I walked up."**

**→ Click `Check this space`.** Let the pipeline start visibly. Then turn to the deck.

*Why this works: you are the user. You are not describing a persona, you are one. And you have disclosed the pre-run in the same breath, so nobody can catch you with it later.*

---

## ACT 2 · 0:25–0:55 · The deck — 7 slides, ~4 seconds each

> Flip fast. **Do not read the slides.** Say one line per slide and move.

| Slide | Say exactly this |
|---|---|
| **1 · Cover** | *(silent — you are still moving)* |
| **2 · "A black hole."** | "Seattle published a report last December where a business owner calls this — their words — a black hole." |
| **3 · 63 / 16 / 6** | "The City counted it. Sixty-three steps. Sixteen forms. Six agencies that don't share a file. On a one-and-a-half percent margin." |
| **4 · The signature** | "And the City named the failure point. People sign the lease before they understand what the space needs." |
| **5 · The flow** | "Tavily makes it true. Claude makes it ordered." |
| **6 · The stack** | "Typed end to end. The keys never leave the server." |
| **7 · Close** | *(silent — leave it up and switch to Tab B)* |

*Slides 5 and 6 are the ones judges score you on for tool use. You only say one line each, but they are on screen long enough to be read — that is deliberate.*

---

## ACT 3 · 0:55–1:43 · The real answer

> Switch to **Tab B**. The report is already there.

**1. Frame it (5s)**

> **"Same question, answered before I walked up. Five agencies. Seven steps, in dependency order."**

**2. The samosas are the hero (8s)** — *point at the verdict line*

> **"And the samosas are what make it complicated. Frying pushes me into a commercial kitchen — a Type One hood, a grease interceptor, and a health plan review."**

**3. The flag that ends people (15s)** — *point at the second flag*

> **"This is the one that ends people. Public Health has to approve the plans *before* construction. Build first, and the penalty is fifty percent of the plan review fee, plus fifty percent of the permit fee."**
>
> **"I didn't know that. Neither does anyone signing on Friday."**

**4. Money back (12s)** — *click `The numbers`*

> **"This side is money back. My Seattle B&O bill is zero — the threshold moved from a hundred thousand to two million in January. Most first-time owners are budgeting for a tax they no longer owe."**

**5. Prove it (8s)** — *click one citation, let the real seattle.gov page open*

> **"Nothing here is hardcoded. Every line is cited, retrieved live. It has to be — these numbers changed this year."**

---

## CLOSE · 1:43–1:50

> Stop clicking. Look up. Say it slowly.

> **"Seattle's answer to the black hole was a static guide. This is the version that knows your business and your address — and it runs while you can still walk away."**

**Then stop talking.** Do not add a thank-you paragraph. It deflates the close.

---

## If you have 20 seconds spare

Click into the follow-up chat and type: **"Can I get the hood installed before the health review?"**
It answers from the report, and if the answer is not in there it calls Tavily itself. That lands the "it is an agent, not a document" point better than any slide.

---

## Q&A — answers, not essays

**"Doesn't this already exist? PermitFlow, PermitNow?"**
> Those are real and well funded, and they sell to contractors managing construction permits. They are downstream of this moment — you are already a customer with a signed lease. This runs before the signature, and it covers licensing, tax, health and fire, not just construction.
> *(Jump to appendix slide "Four differences that matter.")*

**"Why not just ask Claude directly?"**
> Because it would be wrong. The B&O threshold moved to two million in January. The licence exemption is now four thousand dollars. Those live on seattle.gov and nowhere else. A model answering from memory costs a real person real money.
> *(Jump to appendix slide "Because Seattle changed the numbers this year.")*

**"How do you know the ordering is right?"**
> Claude orders by dependency and cites a source for each step. Where the sources do not establish a dependency, it does not invent one — it goes in the honest-gaps tab. This is a first draft to take into a pre-application meeting, not a replacement for one.

**"Isn't this just RAG?"**
> The retrieval is *planned* by reasoning about the specific business, not by embedding a question. Eight queries came from six regulatory triggers Claude identified. And the output is a dependency graph with risk levels, not a summary.

**"What did Tavily actually do?"**
> Search and Extract, in two lanes at once. Search is scoped to an official-domain allowlist. Extract pulls the pages in full, because snippets are too thin to ground a fee or a legal sequence. The follow-up chat has Tavily exposed to Claude as a tool, so it can go fetch a page mid-conversation.
> *(Jump to appendix slide "Architecture.")*

**"What's next?"**
> Parcel-level zoning from the Seattle GIS API — right now the first flag honestly says it is unconfirmed. And the domain allowlist is config, so another city is a config change, not a rewrite.

---

## The three things that must not go wrong

1. **Do not let the live run become the demo.** It will not finish. Start it, leave it, show Tab B.
2. **Do not read a slide out loud.** Act 2 is 30 seconds for 7 slides.
3. **Do not skip the disclosure in Act 1.** "One I ran before I walked up" is the line that makes you trustworthy rather than slick.

---

# The demo recording (for submission)

A recording is not the live pitch. You can edit it, so **show the full pipeline** — that is the
part judges cannot see in a static deck. Target **1:45–2:00**.

## Setup

- Record at **1920 × 1080**. On a Mac: `Cmd + Shift + 5` → Record Selected Portion.
- Browser at **110% zoom**, bookmarks bar hidden, notifications off, one tab only.
- Run the pipeline **once beforehand** to warm DNS and the APIs. Then reload for the take.
- Record **screen first, voice second** if your narration keeps slipping. Reading over a finished
  screen capture is far easier than performing live.

## Shot list

| Time | On screen | Say |
|---|---|---|
| 0:00–0:10 | Landing page, Ada's welcome visible | "Before You Sign tells you what a Seattle space will actually demand — before you commit to it." |
| 0:10–0:22 | Type the concept and `1420 3rd Ave` | "A coffee shop on Third Avenue. And samosas — which turns out to change the whole answer." |
| 0:22–0:40 | Click **Check this space**, pipeline running | "Claude reads the concept and works out what it legally is. Tavily searches the official domains and pulls those pages in full. Two agents at once." |
| 0:40–0:50 | The spoken briefing playing | "Then it briefs you out loud." |
| 0:50–1:10 | **Before you sign** tab, the health-review flag | "This is the flag that ends people. Public Health has to approve the plans before construction. Build first and the penalty is half the plan review fee plus half the permit fee." |
| 1:10–1:25 | **The numbers** tab | "Money out, money back. The B&O threshold moved to two million in January, so this bill is zero." |
| 1:25–1:35 | **Your path** tab, hover an apply link | "Seven steps in dependency order, each with the link that actually starts it." |
| 1:35–1:45 | **Sources** tab, click a citation | "Every claim cited to a live official page." |
| 1:45–2:00 | Follow-up chat, ask one question | "And you can keep asking. The chat can call Tavily again mid-conversation." |

## The 128-second wait

Do not make a judge watch it, and do not pretend it is instant. Speed that segment up and
put a label on it. From the project folder:

```bash
ffmpeg -i raw.mov -filter_complex "[0:v]trim=22:150,setpts=(PTS-STARTPTS)/8[v]" -map "[v]" -an wait_8x.mp4
```

Then overlay the words **"8× — real time 2m 08s"** on that segment. Being visibly honest about
the runtime reads as confidence, and it pre-empts the question.

## Do not

- Do not cut the pipeline out entirely — it is the most convincing part of the product.
- Do not narrate the tabs you are not showing.
- Do not add music under a voiceover at this length; it fights the words.
