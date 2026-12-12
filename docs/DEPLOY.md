# Deployment

**Live:** https://before-you-sign-ten.vercel.app
**Project:** `rajdeeps-projects-92061b70/before-you-sign` · Vercel Hobby (free) · region `iad1`
**Source:** https://github.com/rajdeep-golan/TavilyHackathon

## What is actually deployed

| Piece | Where it runs | Notes |
|---|---|---|
| **Web UI** (`app/page.tsx`, all components) | **Vercel** — static/prerendered | No secrets. Pure client React. |
| **`/api/analyze`** — the orchestrator | **Vercel Function**, `maxDuration = 300` | The only place either API key is read. Streams NDJSON. |
| **`/api/chat`** — follow-up chat | **Vercel Function**, `maxDuration = 120` | Claude with Tavily exposed as a tool. |
| **`/api/parse-speech`** — voice → fields | **Vercel Function**, `maxDuration = 30` | Only called when voice input is used. |
| **Claude Opus 5** | Anthropic API | Called server-side only. |
| **Tavily Search + Extract** | Tavily API | Called server-side only. |
| **Database** | *None.* | Stateless by design — every run is a fresh retrieval, so the answer cannot be stale. |

Region: Vercel default (`iad1`, US East).
Plan: **Hobby (free).**

## Why the free tier is enough

A full run takes **~128 seconds**. That used to be fatal on Vercel — the Hobby cap was 60s.
It is now **300s** with Fluid Compute, which is the default for new projects, so the whole
pipeline fits inside one function invocation with room to spare.

The three routes declare their own ceilings in route segment config:

```ts
export const maxDuration = 300;   // app/api/analyze/route.ts
export const maxDuration = 120;   // app/api/chat/route.ts
export const maxDuration = 30;    // app/api/parse-speech/route.ts
```

## Secrets

Both keys are stored as **Vercel Secrets**, hidden, on Production and Preview:

- `ANTHROPIC_API_KEY`
- `TAVILY_API_KEY`

They are read only inside `app/api/**` via `process.env`. Neither is prefixed `NEXT_PUBLIC_`,
neither is logged, and neither reaches the client bundle. `.env.local` and `.vercel/` are both
covered by `.gitignore` (`.env*` and `.vercel`), verified with `git check-ignore`.

## Redeploying

```bash
vercel --prod
```

To rotate a key:

```bash
vercel env rm TAVILY_API_KEY production
vercel env add TAVILY_API_KEY production
```

## Known limits on the free tier

- **Cold start.** The first request after idle adds a few seconds. Warm it once before demoing.
- **No background workers.** The run happens inside the request, which is why it streams
  progress rather than returning at the end.
- **Concurrency.** Fine for a demo; a real launch would queue runs and persist reports.

## What is deliberately *not* deployed

- No database, no cache, no auth, no session store. Adding a cache would make the output
  stale, which is the one thing this product cannot be.
