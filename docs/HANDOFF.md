# Handoff — continuing on another machine or account

Everything needed to continue is in this repo. Nothing lives in a chat session.

## Start here

```bash
git clone https://github.com/rajdeep-golan/TavilyHackathon.git
cd TavilyHackathon
npm install
cp .env.example .env.local     # then paste the two real keys
npm run dev                    # http://localhost:3000
```

**The two secrets are NOT in git** (correctly). Recreate `.env.local`:

```
ANTHROPIC_API_KEY=sk-ant-...
TAVILY_API_KEY=tvly-...
```

The Tavily key is also at `~/.tavily/env.sh` on the original Mac. The Anthropic key
was created in the Console as `before-you-sign-hackathon` with a 30-day expiry — if it
is gone, make a new one at platform.claude.com.

## State as of this handoff

Working and verified live:
- Full pipeline: Claude plans 8 queries, Tavily searches official domains and extracts
  the pages, Claude synthesises a cited report. ~130s end to end.
- Second agent (Neighborhood) on the open web, in parallel, best-effort.
- Voice intake: one spoken sentence, auto-stops on 1.6s silence, Claude splits it into
  business + address.
- Spoken 5-slide briefing, written by Claude, played as a slideshow.
- Tabbed report + Ask Ada chat where Tavily is a tool Claude can call mid-conversation.
- Apply links on every step; agency website links; currency symbols enforced.

Deployed: `before-you-sign-ten.vercel.app` (see `docs/DEPLOY.md`).

## Known issues / next steps

1. **Runtime is ~130s.** The biggest remaining weakness. Split synthesis into parallel
   specialists writing sections concurrently.
2. **Parcel zoning is always unconfirmed** — it is the critical flag on every run by
   design. Seattle publishes parcel data; wiring it in would close the biggest unknown.
3. `max_tokens` is 32000 for synthesis. It was 16000 and that truncated the report once
   the briefing was added. If you add more output fields, watch for truncation again —
   the symptom is a JSON parse error around position ~12500.
4. Microphone is blocked in the Claude desktop browser pane. Demo voice in real Chrome.

## Do not regress these

- Secrets are read only inside `app/api/**`. The client bundle must never import
  `lib/claude.ts` or `lib/tavily.ts`.
- Claude must never invent a source id, a fee or a zoning conclusion. The honest
  "Not confirmed in retrieved sources" behaviour is a feature — judges respond to it.
- The repair path on synthesis keeps the typed tool. Do not let it fall back to
  plain-text JSON parsing; that was the cause of the failures on demo day.

## Docs map

| File | What it is |
|---|---|
| `CLAUDE.md` | Architecture, conventions, env rules, status |
| `docs/PRD.md` | Full product requirements + money-layer addendum |
| `docs/SECTIONS.md` | What every UI section does and the line to say when demoing |
| `docs/PITCH.md` | 1:50 pitch script and shot list |
| `docs/SUBMISSION.md` | Submission blurb and Tavily feature list |
| `docs/DEPLOY.md` | Deployment notes |
| `docs/demo.mp4` | 1:57 screen recording of the real flow |
| `docs/before-you-sign-demo.mp4` | 68s narrated slide film |
