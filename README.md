# OAuth Approval Guides

A working experience that answers, for any app a developer wants their AI agent's users to connect: **how hard is it to get an OAuth app ready for production, how long will approval take, and what can an agent do versus what must a human do.**

Live demo: https://oauth-approval-guides.netlify.app

## What it is

- **A library of 5 hand-researched guides** (`data/guides.json`): GitHub (easy, self-serve), Slack (moderate, marketplace review), Gmail (hard, restricted-scope verification), LinkedIn (hard, gated partner products), Instagram (very hard, App Review + business verification). Picked to span the difficulty spectrum and the three approval "tiers" (no review / review to scale / gated business application).
- **A live generator**: submit any app name or website. The agent (1) asks an LLM to propose the provider's official doc URLs, (2) fetches and verifies each URL itself, (3) has the LLM fill a fixed guide schema using only the fetched text, (4) filters the guide's sources down to pages actually read, and (5) labels confidence, dropping to Low when evidence is thin.

## Honesty model (the core product decision)

Provider OAuth guidance goes stale fast, so every guide separates three things:

- `sources` - only pages the pipeline actually fetched and read. Generated guides cannot cite a page that did not load.
- `tested` - what was verified hands-on. Current answer: nothing was verified by registering real provider apps; all library claims were re-checked against live official docs on 8 Dec 2026.
- `uncertain` - what we could not verify, stated per guide.

The library guides carry per-claim confidence notes; generated guides say "Not found in sources" rather than guessing.

## Run it

Local (Node 18+, zero dependencies):

```
node server.js     # http://localhost:3000
```

Live generation needs an OpenAI-compatible LLM endpoint:

```
LLM_BASE_URL=https://api.groq.com/openai/v1 \
LLM_API_KEY=... \
LLM_MODEL=llama-3.3-70b-versatile \
node server.js
```

Without those variables the library works and the generator says it is disabled.

## Deploy (how the demo is hosted)

Netlify: static site from `public/`, one serverless function (`netlify/functions/api.js`) serving `/api/*` (60s execution budget). `netlify.toml` wires redirects. LLM credentials live in Netlify environment variables only - never in this repo.

## Key decisions

1. **Depth on the approval tiers over breadth of apps.** The 100-app library is a repetition of one template; the take-home shows the template is right across the easy-to-gated spectrum.
2. **Agent-can vs human-must on every guide.** The most useful product truth: agents can map scopes, draft justifications and prepare review packages, but only the developer can own provider accounts, pass business verification, and pay for security assessments.
3. **"Start managed" as first-class advice.** Each guide states whether Composio provides a managed OAuth app for that provider (checked against the Composio managed-auth catalog on 8 Dec 2026), because launching on a managed app skips the review tiers entirely.
4. **Fetch-verified discovery instead of a search API.** Search-engine HTML endpoints bot-block datacenter IPs, so the generator has the LLM propose official doc URLs and then fetches each one. Hallucinated URLs simply fail to load and are dropped - they can never be cited.

## Limitations

- Nothing was tested by registering real provider apps; timelines are provider-stated estimates, labelled as such.
- Generated guides on the serverless demo are not persisted (read-only filesystem); regenerate to see one again. The local server caches them in `data/generated.json`.
- The demo LLM (free/anonymous tier) is rate-limited; a live generation can take up to a minute or occasionally fail with a retryable error.
- The Composio-managed check for live-generated guides is not done (library guides only).

## Verification pass (8 Dec 2026)

Every library guide was re-checked against the live official sources it cites. What changed: Slack review timelines were added from Slack's review guide (initial up to 10 business days, functional up to 10 weeks for new submissions); Slack's marketplace rejection threshold (under 10 active workspaces and under 20 MAU) was made exact; Gmail's restricted-scope set (8 scopes) and CASA assessment requirement were confirmed from Google's own FAQ; LinkedIn's company-page association requirement was sourced; all five providers were confirmed present in Composio's managed OAuth app catalog. What could not be verified is stated in each guide's `uncertain` field.
