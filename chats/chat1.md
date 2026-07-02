# Multi-model AI generation tool

_Started 2026-07-02 15:10 UTC_

---

## User

Design a local developer tool for generating images and video through a multi-model AI API. Screens: (1) a model picker grouped by modality with three featured models — Seedance 2.0 (video), GPT Image 2, Nano Banana (image); (2) a generation console with a schema-driven parameter form — text prompt, sliders for numeric params like duration, dropdowns for enums like resolution, toggles for booleans, and a drag-drop reference-image uploader; (3) a live job dashboard showing queued/running/completed states with the rendered image or video output; (4) a settings panel for the API key. Utilitarian, fast, dark developer-tool aesthetic.

## Assistant

Detailed spec, clear aesthetic (dark developer tool), and a defined starting point — I'll build it directly as one interactive Design Component with all four screens and a working job simulation. Setting up now.

_[tool: set_project_title]_

_[tool: dc_write]_

_[tool: ready_for_verification]_

## User

Found issues — fixing…

## Assistant

_[tool: dc_html_str_replace]_

Fixed the prompt textarea — it now binds `value` as an attribute and stays in sync with state.

The tool is complete: model picker (3 featured + video/image groups), schema-driven console with sliders/enum segments/toggles/drag-drop reference uploader plus a live request-JSON preview, a job dashboard that runs jobs queued→running→completed with output placeholders, and a settings panel for the API key. Accent color, start screen, and job simulation are exposed as tweaks.

## User

this is for creating UI for atlas.ai check their api documentation and make changes accordingly

## Assistant

Good — Atlas Cloud is a real "full-modal" unified inference API (400–600+ models, one key, OpenAI-compatible). I'll ground the tool in its actual API: real base URL (`api.atlascloud.ai/api/v1`), the `generateVideo`/`generateImage` endpoints, provider-prefixed model slugs, real parameter names (`image_url`, `aspect_ratio`, `enable_prompt_expansion`, `duration`, prediction-based async jobs), and Atlas branding.

_[tool: dc_js_str_replace]_

_[tool: dc_js_str_replace]_

_[tool: dc_js_str_replace]_

_[tool: web_search]_

Fetched the developer page — confirms the async prediction model (POST → prediction id → poll `GET` until `succeeded`, ~2s), OpenAI-compatible `api.atlascloud.ai/v1` for chat vs `/api/v1/model/*` for media, `ATLASCLOUD_API_KEY`, and the real featured set (Seedance 2.0, Kling 3.0, Nano Banana Pro, GPT Image 2). Applying the rest.

_[tool: dc_js_str_replace]_

_[tool: dc_js_str_replace]_

_[tool: web_fetch]_

_[tool: dc_js_str_replace]_

_[tool: dc_js_str_replace]_

_[tool: dc_js_str_replace]_

_[tool: dc_js_str_replace]_

_[tool: dc_js_str_replace]_

Now the template edits — branding, the request-preview endpoint, and settings copy.

_[tool: dc_html_str_replace]_

_[tool: dc_html_str_replace]_

_[tool: dc_html_str_replace]_

_[tool: dc_html_str_replace]_

_[tool: dc_html_str_replace]_

Rebranded to Atlas Cloud and grounded everything in the real API. Let me verify.

_[tool: ready_for_verification]_

## User

I dont want it to look like typical AI generated design make it better

## Assistant

You're right — the rounded-card-on-black-with-a-neon-green-accent look is exactly the generic AI-dev-tool cliché. I'll redesign it into something with a real point of view: a **terminal-native instrument** aesthetic — squared geometry and hairline dividers instead of rounded cards, monospace-forward typography using the actual API parameter names as labels, a catalog that reads like `models list` CLI output, monospace block-character progress bars, technical "render slates" with crop marks instead of gradient placeholders, and a restrained earthy palette (burnt-orange accent, desaturated status colors) instead of the neon.

Rewriting the whole thing with that system while keeping all four screens and the live behavior:

_[tool: dc_write]_

_[tool: show_html]_

Let me clean up the leftover dead code in the slate styling first, then verify visually.

_[tool: dc_js_str_replace]_

_[tool: show_html]_

Good — the terminal/catalog direction reads well. One issue: the featured card names wrap awkwardly. Fixing the header layout.

_[tool: dc_html_str_replace]_

Now let me check the console and jobs screens (the mono progress bars and render slates).

_[tool: multi_screenshot]_

Excellent — this is a completely different, opinionated aesthetic now. Let me confirm the completed-job slate renders correctly, then hand off.

_[tool: save_screenshot]_

_[tool: save_screenshot]_

_[tool: save_screenshot]_

Great — the completed slate (play triangle, filename, timecode, `[succeeded]` in sage) all render. One tiny thing: "re-run" wraps. Fixing, then final verification.

_[tool: dc_html_str_replace]_

_[tool: delete_file]_

Redesigned into a terminal-native instrument aesthetic — no more generic rounded-card-on-neon look.

_[tool: ready_for_verification]_

