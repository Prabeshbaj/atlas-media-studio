import type { Field, Model, ParamValue } from "./types";

// The three models in scope, with their real Atlas Cloud endpoint slugs.
// Each model exposes a text→ variant and an image→ (image-to-video / edit) variant;
// the right one is chosen at submit time based on whether a reference image is attached.
export const MODELS: Model[] = [
  {
    id: "bytedance/seedance-2.0",
    name: "Seedance 2.0",
    provider: "ByteDance",
    modality: "video",
    featured: true,
    desc: "Multimodal video from a text prompt or an image first frame. 4–15s clips with native audio and strong character consistency.",
    tags: ["text→video", "image→video", "1080p", "native audio"],
    slugs: {
      text: "bytedance/seedance-2.0/text-to-video",
      image: "bytedance/seedance-2.0/image-to-video",
    },
  },
  {
    id: "bytedance/seedance-2.0-mini",
    name: "Seedance 2.0 Mini",
    provider: "ByteDance",
    modality: "video",
    featured: false,
    desc: "Lightweight, economical video generation from a text prompt or image first frame. Faster and cheaper than Seedance 2.0.",
    tags: ["text→video", "image→video", "economical", "fast"],
    slugs: {
      text: "bytedance/seedance-2.0-mini/text-to-video",
      image: "bytedance/seedance-2.0-mini/image-to-video",
    },
  },
  {
    id: "bytedance/seedance-2.0-fast",
    name: "Seedance 2.0 Fast",
    provider: "ByteDance",
    modality: "video",
    featured: false,
    desc: "Fast video from a text prompt or image first frame with native audio — ~3x faster and ~91% cheaper than Seedance 2.0.",
    tags: ["text→video", "image→video", "fast", "low-cost"],
    slugs: {
      text: "bytedance/seedance-2.0-fast/text-to-video",
      image: "bytedance/seedance-2.0-fast/image-to-video",
    },
  },
  {
    id: "openai/gpt-image-2",
    name: "GPT Image 2",
    provider: "OpenAI",
    modality: "image",
    featured: true,
    desc: "High-fidelity generation with reliable in-image text and precise prompt adherence. Attach an image to edit it.",
    tags: ["text→image", "editing", "2K"],
    slugs: {
      text: "openai/gpt-image-2/text-to-image",
      image: "openai/gpt-image-2/edit",
    },
  },
  {
    id: "google/nano-banana-2",
    name: "Nano Banana",
    provider: "Google",
    modality: "image",
    featured: true,
    desc: "Fast, low-cost image generation and editing. Great default for rapid iteration and img2img.",
    tags: ["text→image", "editing", "fast"],
    slugs: {
      text: "google/nano-banana-2-lite/text-to-image",
      image: "google/nano-banana-2-lite/edit",
    },
  },
];

// Choose the concrete endpoint slug for a submission: the image variant when a
// reference/input image is attached, otherwise the text variant.
export function resolveSlug(model: Model, hasImage: boolean): string {
  return hasImage ? model.slugs.image : model.slugs.text;
}

// Build the JSON request body for a submission (or its preview). The two modalities
// use different contracts:
//   • video (Seedance) — params nested under `input`; reference image is the Asset
//     Library id passed as `image: "asset://<id>"`.
//   • image (GPT Image 2 / Nano Banana) — flat body per the older tutorial; reference
//     image is the uploaded public URL passed directly as `image_url`.
// `reference` is the resolved value for the attached image (asset://<id> for video,
// a plain URL for image); pass a placeholder for the preview.
export function buildRequestBody(
  model: Model,
  params: Record<string, ParamValue>,
  reference: string | null,
): Record<string, unknown> {
  const hasImage = !!params.image_url;
  const slug = resolveSlug(model, hasImage);

  if (model.modality === "video") {
    const input: Record<string, unknown> = { prompt: String(params.prompt || "") };
    if (hasImage && reference) input.image = reference;
    if (Number(params.seed) > 0) input.seed = Number(params.seed);
    input.duration = params.duration;
    input.resolution = params.resolution;
    input.aspect_ratio = params.aspect_ratio;
    if (params.enable_prompt_expansion) input.enable_prompt_expansion = true;
    return { model: slug, input };
  }

  // Image — flat body.
  const body: Record<string, unknown> = { model: slug, prompt: String(params.prompt || "") };
  if (hasImage && reference) body.image_url = reference;
  if (Number(params.seed) > 0) body.seed = Number(params.seed);
  body.aspect_ratio = params.aspect_ratio;
  body.resolution = params.resolution;
  body.num_images = params.num_images;
  body.output_format = params.output_format;
  if (params.enable_prompt_expansion) body.enable_prompt_expansion = true;
  return body;
}

// Schema-driven parameter form, keyed on modality — mirrors real Atlas Cloud
// parameter names (image_url, aspect_ratio, enable_prompt_expansion, …).
export function schemaFor(model: Model): Field[] {
  if (model.modality === "video") {
    return [
      {
        key: "prompt",
        type: "text",
        label: "prompt",
        placeholder:
          "A neon koi drifting through a rain-soaked Tokyo alley, slow dolly-in, volumetric light...",
        default: "",
      },
      {
        key: "image_url",
        type: "image",
        label: "image_url",
        hint: "optional · image-to-video first frame",
        default: null,
      },
      { key: "duration", type: "slider", label: "duration", min: 4, max: 15, step: 1, unit: "s", default: 5 },
      { key: "resolution", type: "enum", label: "resolution", options: ["480p", "720p", "1080p"], default: "1080p" },
      { key: "aspect_ratio", type: "enum", label: "aspect_ratio", options: ["16:9", "9:16", "1:1", "auto"], default: "16:9" },
      { key: "seed", type: "slider", label: "seed", min: 0, max: 99999, step: 1, default: 0 },
      {
        key: "enable_prompt_expansion",
        type: "toggle",
        label: "enable_prompt_expansion",
        hint: "auto-optimize prompt",
        default: false,
      },
    ];
  }
  return [
    {
      key: "prompt",
      type: "text",
      label: "prompt",
      placeholder:
        "Isometric miniature city inside a glass sphere, soft studio light, ultra-detailed...",
      default: "",
    },
    {
      key: "image_url",
      type: "image",
      label: "image_url",
      hint: "optional · image-to-image",
      default: null,
    },
    { key: "aspect_ratio", type: "enum", label: "aspect_ratio", options: ["1:1", "16:9", "9:16", "4:3", "3:4"], default: "1:1" },
    { key: "resolution", type: "enum", label: "resolution", options: ["1K", "2K"], default: "1K" },
    { key: "num_images", type: "slider", label: "num_images", min: 1, max: 4, step: 1, default: 1 },
    { key: "seed", type: "slider", label: "seed", min: 0, max: 99999, step: 1, default: 0 },
    { key: "output_format", type: "enum", label: "output_format", options: ["png", "jpeg", "webp"], default: "png" },
    {
      key: "enable_prompt_expansion",
      type: "toggle",
      label: "enable_prompt_expansion",
      hint: "auto-optimize prompt",
      default: false,
    },
  ];
}

// "ByteDance" → "BD", "OpenAI" → "OA" — provider monogram.
export function monogram(p: string): string {
  return p
    .replace(/[^A-Za-z ]/g, "")
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function randId(): string {
  let s = "";
  while (s.length < 26) s += Math.random().toString(36).slice(2);
  return s.slice(0, 26);
}

// 16-cell monospace block-character progress bar: "██████░░░░░░░░░░".
export function blocks(pct: number): string {
  const total = 16;
  const f = Math.max(0, Math.min(total, Math.round((pct / 100) * total)));
  return "█".repeat(f) + "░".repeat(total - f);
}

export function timeAgo(ts: number): string {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return s + "s ago";
  if (s < 3600) return Math.floor(s / 60) + "m ago";
  return Math.floor(s / 3600) + "h ago";
}
