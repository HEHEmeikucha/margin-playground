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
npm run build
npm run start
```

## Routes

- `/` — Home
- `/play` — experiment directory
- `/play/[slug]` — experiment detail template
- `/lab` — work in progress
- `/ideas` — public idea desk
- `/about` — about MARGIN

## Add an experiment

1. Create a new experiment component under `src/components/experiments/` in a later implementation phase.
2. Add its metadata to `src/data/experiments.ts`.
3. Give it a unique `slug`.
4. The directory and detail route will pick up the metadata automatically.

For Phase 1, experiment detail pages are intentionally marked as prototypes. The actual mini-games, visual interactions, and AI tools will be implemented in the next phase.

## Design direction

- Paper background: `#F4F1EA`
- Ink: `#28251F`
- Accent coral: `#D96B50`
- Editorial display typography with restrained motion
- Responsive layouts and reduced-motion support
