# Submission

**Project** Before You Sign — Seattle
**Track** Main Street (Track B)
**Repo** https://github.com/rajdeep-golan/TavilyHackathon
**Demo video** `docs/demo.mp4`
**Built by** Rajdeep Golan (solo)

## Blurb (2–3 sentences)

Seattle's own Innovation & Performance team calls opening a business here "a black
hole" — 63 steps and 16 forms across six agencies — and says owners routinely sign a
lease before they understand any of it. Before You Sign takes a business idea and a
Seattle address and returns a cited, dependency-ordered permit plan: every agency with
jurisdiction, what each step costs, what blocks what, the money you can claim back, and
a direct link to each application. Claude plans the retrieval and synthesises the
report; Tavily retrieves and extracts live from seattle.gov, kingcounty.gov and wa.gov,
so every figure traces to a government page retrieved seconds earlier — and Claude keeps
Tavily as a callable tool afterwards, so follow-up questions trigger fresh searches.

## Tavily features used

- **Search** — 8 planner-written queries per run, scoped with `includeDomains` to
  official domains; a second agent searches the open web for the neighbourhood read.
- **Extract** — full markdown of the top official pages. This is what grounds every
  cost and procedure claim; search snippets alone are not enough.
- **Map / Crawl** — used during research to discover the correct sub-pages under
  seattle.gov/sdci.
- **Tool use** — Tavily Search is exposed to Claude as a tool in the follow-up chat, so
  the model decides when it needs fresh retrieval.
- **Agent Skills** — all six Tavily skills installed; `tavily-search` and
  `tavily-research` used during the research phase.

## What makes it not a chatbot

Every claim carries a numbered citation resolving to a live government URL with a
retrieval timestamp. Where a figure is not published, it says
"Not confirmed in retrieved sources" instead of inventing one — there is a whole tab
for what it could not establish. It never asserts a parcel's zoning; it escalates that
as a critical flag, because a wrong zoning guess is the most expensive error it could
make.
