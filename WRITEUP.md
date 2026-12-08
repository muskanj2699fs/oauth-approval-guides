# OAuth Approval Guides: product decisions (DRAFT for Muskan to edit)

Live demo: https://oauth-approval-guides.netlify.app

## The problem as I read it
A developer building an AI agent has to ask three questions before launch: how hard is it to get an OAuth app ready, how long will approval take, and what can an agent do for me versus what must I do. Today the answers are scattered across provider docs, forums and support emails.

## How I approached it
My working rule for this take-home: think like a product manager, create like a product manager, but test and review like a developer. The product calls (scope, the three tiers, the agent-can vs you-must split) are PM work. The proof is developer work: every claim traced to a live source, input edge cases exercised until the errors are clean, and labels that say "not verified" wherever verification was not possible.

## Key learning: there are three tiers, not one
1. Self-serve, no review (GitHub). Setup is minutes.
2. Self-serve to build, review to scale (Slack Marketplace, Google sensitive/restricted scopes, Meta App Review). The demo works on day one; production access is where the weeks go.
3. Gated by business application (LinkedIn partner products, Meta Tech Provider). Eligibility, not effort, is the blocker.
Composio's managed OAuth apps skip tier 2 and 3 for launch, so the guide's most useful advice is often: start managed, move to your own app only for branding, custom scopes or quota.

## Scope decision
Five apps, picked to span difficulty: GitHub (easy), Slack (moderate), Gmail (hard, with published timelines: 2-3 / 10 business days / about 6 weeks), LinkedIn (gated), Instagram (very hard). Plus a live generator for any other app. I chose depth on the difference between tiers over breadth, because the 100-app library is a repetition of the same template once the template is right.

## Guide template (every guide, same shape)
Difficulty rating, setup time, approval wait, recommended path, steps, nuances, agent-can vs you-must, sources, what was tested, what is uncertain, confidence.

## Verification pass (8 Dec 2026)
Every guide was re-checked against the live official sources it cites. Corrections from that pass: Slack review timelines are now quoted from Slack's own review guide (initial up to 10 business days; functional up to 10 weeks for new submissions), the Marketplace rejection threshold is exact (<10 active workspaces and <20 monthly active users), Gmail's 6-week restricted-scope estimate and the 8 restricted Gmail scopes were confirmed in Google's own FAQ, the CASA security assessment is named, and all five providers were confirmed in Composio's managed OAuth app catalog. What stayed unverifiable is stated per guide.

## Developer QA pass (8 Dec 2026)
The deployed app was exercised the way a developer would review it. Empty, malformed and oversized inputs return clean 400s with messages that say what to fix; a busy model returns 502 with "wait a minute and try again" instead of a raw upstream error; gibberish and non-app queries degrade to an honest all-"Not found in sources" guide rather than a hallucinated one; mobile layout was checked at a 390px viewport; all 16 cited source links were re-fetched live (16/16 OK); the README setup steps were re-run in a clean directory.

## Honesty rules
- Nothing here was tested by creating real provider apps. Guides say so. Next step: register real apps for GitHub and Google (test mode), record true time taken.
- Timelines come only from provider-stated numbers, labelled as targets. Where no number was found, the guide says so.
- The live generator may only cite pages it actually read, must write "Not found in sources" instead of guessing, and drops to Low confidence when evidence is thin.

## What an agent can and cannot do
Can: map features to scopes, draft justifications and review materials, write OAuth code, monitor status. Cannot: log into provider portals as the developer, pass business or domain verification, pay for security assessments, answer reviewers.

## What I would build next
Hands-on attempts per app, freshness checks that re-read sources weekly and flag changes, community corrections with "worked / didn't work" votes, then scale to 100 apps using the same pipeline.
