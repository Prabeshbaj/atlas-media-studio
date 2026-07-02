import type { Field, Model } from "./types";

// The featured set and catalog, grounded in the real Atlas Cloud model slugs.
export const MODELS: Model[] = [
  {
    id: "bytedance/seedance-2.0",
    name: "Seedance 2.0",
    provider: "ByteDance",
    modality: "video",
    featured: true,
    desc: "Multimodal video from text, image, video & audio. 4–15s clips with native audio and strong character consistency.",
    tags: ["text→video", "image→video", "1080p", "native audio"],
  },
  {
    id: "openai/gpt-image-2",
    name: "GPT Image 2",
    provider: "OpenAI",
    modality: "image",
    featured: true,
    desc: "High-fidelity generation with reliable in-image text and precise prompt adherence. Up to 2K.",
    tags: ["text→image", "editing", "2K"],
  },
  {
    id: "google/nano-banana-pro",
    name: "Nano Banana Pro",
    provider: "Google",
    modality: "image",
    featured: true,
    desc: "Fast, low-cost image generation and editing. Great default for rapid iteration and img2img.",
    tags: ["text→image", "editing", "fast"],
  },
  {
    id: "kwaivgi/kling-v3.0",
    name: "Kling 3.0",
    provider: "Kwaivgi",
    modality: "video",
    featured: false,
    desc: "Cinematic image-to-video with fluid motion and long-duration support.",
  },
  {
    id: "google/veo-3.1",
    name: "Veo 3.1",
    provider: "Google",
    modality: "video",
    featured: false,
    desc: "Text/image-to-video with synchronized audio and chained scene extensions.",
  },
  {
    id: "black-forest-labs/flux-1.1-pro",
    name: "FLUX 1.1 Pro",
    provider: "Black Forest Labs",
    modality: "image",
    featured: false,
    desc: "Photoreal detail with excellent composition and prompt control.",
  },
  {
    id: "ideogram-ai/ideogram-v3",
    name: "Ideogram v3",
    provider: "Ideogram AI",
    modality: "image",
    featured: false,
    desc: "Best-in-class typography and poster layouts.",
  },
  {
    id: "recraft-ai/recraft-v3",
    name: "Recraft V3",
    provider: "Recraft AI",
    modality: "image",
    featured: false,
    desc: "Vector, icon and brand-style illustration.",
  },
];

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
