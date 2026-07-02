# Atlas Cloud · AI Media Studio

A local developer tool for generating images and video through the [Atlas Cloud](https://atlascloud.ai)
multi-model inference API — a terminal-native instrument for driving `generateImage` /
`generateVideo` predictions across 300+ image & video models behind one key.

This is a production React implementation of a design exported from
[Claude Design](https://claude.ai/design). The original prototype and the design
conversation are preserved under [`project/`](project/) and [`chats/`](chats/); see
[`HANDOFF.md`](HANDOFF.md) for the export notes.

## Screens

- **Model catalog** — three featured endpoints (Seedance 2.0, GPT Image 2, Nano Banana Pro)
  plus video/image model lists rendered like `models list` CLI output.
- **Generation console** — a schema-driven parameter form (prompt textarea, monospace-block
  sliders, enum segment buttons, boolean toggles, drag-drop reference-image uploader) with a
  live `request.json` preview keyed to the selected model's real Atlas parameter names.
- **Predictions dashboard** — jobs stream `queued → processing → succeeded` with block-character
  progress bars and technical render slates (crop marks, play triangle for video output).
- **Settings** — API key + base URL with `.env` preview, persisted to `localStorage`.

Generation is **simulated** on a timer (no key required to exercise the full UI); the request
shapes and endpoints mirror the real async prediction flow (submit → prediction id → poll
`GET /model/{id}` until `succeeded`).

## Design system

- **Aesthetic:** terminal-native — squared geometry, hairline dividers, no rounded cards.
- **Type:** IBM Plex Mono for controls/labels/data, IBM Plex Sans for prose.
- **Palette:** near-black surfaces (`#0b0b0d`), burnt-orange accent (`#d1774e`), desaturated
  status colors (amber queued / slate processing / sage succeeded).

## Getting started

```bash
npm install
npm run dev      # start the Vite dev server
npm run build    # typecheck + production build to dist/
npm run preview  # serve the production build
```

## Project structure

```
src/
  App.tsx                    # shell: sidebar, status strip, screen switch
  index.css                  # global reset, fonts, scrollbar/range styling, keyframes
  lib/
    types.ts                 # Model, Field, Job, Screen types
    models.ts                # MODELS catalog, schemaFor(), formatting helpers
    useMediaStudio.ts        # all app state + behavior (params, job simulation, settings)
    ui.ts                    # shared font stacks + status color map
  components/
    Sidebar.tsx  ModelsScreen.tsx  ConsoleScreen.tsx  JobsScreen.tsx  SettingsScreen.tsx
```

The accent color is a CSS variable (`--accent`) defined in `index.css`, matching the
prototype's themeable accent.
