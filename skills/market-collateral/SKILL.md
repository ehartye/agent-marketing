---
name: market-collateral
description: Advise on or draft marketing collateral such as product pages, native launch posts, demos, screenshots, store-page assets and trailers, creator kits, quickstarts or campaign copy.
---

# Make the useful outcome visible

Read [collateral craft](../../craft/collateral.md). Start from the project's positioning, audience, channel, actual product and CTA. Choose the smallest asset that makes the payoff credible and helps the next action; do not expand into a full brand suite unless requested.

Draft a message spine: audience situation, outcome, proof, distinction, next action. Adapt it to the native channel and viewing context. Demonstrate real current behavior; distinguish planned features and concept visuals. Verify factual claims and obtain appropriate permission/context for testimonials or private material. Keep family/child private details out of public drafts unless specifically chosen by the owner.

For a landing page include who it helps, concrete payoff, actual demonstration, access/price, relevant limits and one CTA. For a press/creator kit provide concise reusable facts, approved screenshots/logo/video, try link and an owner-chosen contact route. For a tool, validate the runnable quickstart. For a game, ensure the clip conveys genre and the playable loop.

For a game's store page, read [game launch craft](../../craft/games.md): Steam's capsule sizes and the title-only reading of its text rule, gameplay-only screenshots, the trailer specification and the measured anatomy of trailers, and the AI-assistance statement each venue asks for. Check every asset at its target size against the guide's checklist; a title-screen crop with a tagline and menu buttons is not a capsule. Build the inventory of what ships and how it was made before drafting an AI statement, and never write one from memory.

Use available agent-vids/prose/sprites/beeps skills only when the requested asset needs them. They are optional; a concise text-and-screenshot draft can stand alone. Current platform dimensions/specifications should come from official sources.

Deliver the actual draft/artifact plus a brief claim and CTA review. Finish when it is reviewable at its target size and every material claim matches the product. Publication remains an explicitly instructed action.

Put the work in collateral slots (see market-desk): one slot per place an asset goes, every candidate added with `marketing asset add` and its source, the owner's choice recorded with `asset pick` and each reject with its reason. Candidates are kept; an artifact can be linked but is not where the choice lives.

Reuse the existing slot for every revision or phase of the same deliverable. Put round/version information in candidate labels and provenance, not in a new choice set. Keep originals, revised candidates, picks and rejects together. Separate slots are for genuinely different uses or independent choices, not a fresh generation pass. To repair an unpicked duplicate set, use `marketing asset slot merge <source-slot-id> --into <original-slot-id>` with the current revision; files and statuses remain intact. A source with decision history requires explicit reconciliation.
