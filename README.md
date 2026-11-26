# MARGIN — Phase 1 starter

An editorial-style personal playground for small games, visual experiments, AI toys, and public ideas.

## Requirements

- Node.js 20.9 or newer
- npm

## Run locally

```bash
npm ci
npm run dev
```

Open http://localhost:3000.

Use `npm ci` to reproduce the versions in the committed lockfile. Update the
manifest and lockfile together when changing dependencies.

## Useful commands

```bash
npm run typecheck
npm run test:seven-sins
npm run build
npm run start
```

## Routes

- `/` — Chinese cover; `/en` — English cover
- `/play` — published, playable experiments
- `/play/[slug]` — published experiment experience
- `/lab` — work in progress
- `/lab/[slug]` — in-progress experiment preview
- `/ideas` — public idea desk
- `/about` — about MARGIN

Each route and experiment has an English counterpart under `/en` with the same
slug. The masthead switch keeps the current page (including its anchor and
query). Direct URLs always determine the edition; no preference redirects them.
The optional `/edition` entry opens the last manually selected cover, or the
Chinese cover if no choice has been saved.
Set `MARGIN_SITE_URL` to the public origin before a production build to emit the
correct canonical and `hreflang` links. The Word Playground interface is
bilingual, but the prompt bank and word-matching rules still use English.

## Add an experiment

1. Record unbuilt concepts in `src/data/ideas.ts`.
2. When work starts, add metadata with a unique, URL-safe `slug` and `status: "in-progress"` to `src/data/experiments.ts`. Array order is the display order within each status.
3. Add the experience component under `src/components/experiments/` and register it by slug in `src/experiments/registry.ts`. A Lab preview can show the experiment description before a component is registered.
4. Verify the Lab preview before changing the status to `published`. A published record without a registered component stays out of Home, Playground, and Surprise me.

The directories and both detail routes pick up these changes without route edits.
The homepages keep a hand-picked issue selection. The English cover also adds
featured published works and its primary CTA follows the published collection.

**MARGIN-TEST-002 — 七宗罪 × 七美德** is available at
`/play/seven-sins-seven-virtues` and as **Seven Deadly Sins × Seven Virtues** at
`/en/play/seven-sins-seven-virtues`. V2 uses the same 56 question IDs across
[28 two-item behavior facets](src/experiments/seven-sins/question-bank.ts).
The English [questions](src/experiments/seven-sins/questions.en.ts) are
editorial adaptations keyed to those facets and item slots, not a separate test.
Each facet is normalized to 0–100 and rounded before the two equally weighted
facets are averaged and rounded into an independent dimension score. The seven
pair plots show both scores without subtracting either: 65 and above is high,
below 40 is low, and a middle score on either axis gives a mixed reading.
The five macro categories are unchanged. Facets are prompts for reflection,
not validated psychological factors.

Drafts, shuffled order and the last completed report are shared by both editions
in the current browser. After switching editions, use Resume or View last
result; the language does not change scores. V1 responses are not rescored or
resumed in V2; a completed V1 score
summary remains available separately on the cover. The 1080 × 1350 share PNG
and copyable summary show totals, not individual responses. The
[score and storage tests](tests/seven-sins.test.mjs) cover facet assignment and
rounding, independence, pair coordinates, all 64 macro count combinations and
the separation of local records by version.

## Design direction

The homepage is **MARGIN — The Colorful Side of Ideas**: a flat, print-inspired
web zine with a cobalt cover, independent experiment posters, and a paper-note
Idea Desk. The [V3 homepage styles](src/components/home/home.module.css) apply
to `/en`; the [Chinese cover](<src/app/(zh)/page.tsx>) reflows the same issue
around Chinese type and uses self-hosted Source Han subsets with OFL notices.
The [interior routes](<src/app/(zh)/(studio)>)
share the V3 palette, typography and controls through the
[Studio stylesheet](src/components/studio/studio.module.css). Lab is a poster
index, Idea Desk is an editorial noticeboard, and About is a studio manifesto.

- The [V3 SVG plates](public/images/margin-v3/) are original local artwork.
  Ink Bloom loads with the first view; the experiment plates load as needed.
  The current routes do not load the legacy Dream Bin or require WebGL.
- The homepage uses locally hosted Bricolage Grotesque and Space Grotesk
  alongside the existing IBM Plex Mono and Instrument Serif. The Studio
  routes use Fraunces Italic for editorial accents. The local font files and
  their SIL Open Font Licenses live under [fonts](src/app/fonts/).
- Museum of Almost uses four original 2D exhibit prints and an accessible
  directory. Opening a print shows its existing caption; Escape or Gallery
  returns focus to the print or directory control. Word Playground keeps its
  writing, redraw, timer and replay rules.
- The cover and interior share the masthead, current-section indicators, and
  a native mobile disclosure. Experiment return links land on the matching
  archive entry, even when the detail is opened directly.
- Text selection uses dark ink on light and bright surfaces, with the inverse
  on dark surfaces. Light panels nested in dark sections restore the default
  selection colors. Forced-colors mode uses the browser's selection palette.
- In compatible browsers, the editorial heading nudges on internal link
  activation and settles after the route changes. Navigation does not wait
  for the exit cue, and links and experiment controls remain interactive.
  First loads, same-page anchors and reduced-motion visits skip the effect.
- The homepage prioritizes the Lab until a playable release is available.
  The random entry is shown only when there are at least two published works.
