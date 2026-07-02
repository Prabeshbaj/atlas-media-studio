// Shared font stacks, matching the prototype's inline references.
export const MONO = "'IBM Plex Mono', monospace";
export const SANS = "'IBM Plex Sans', system-ui, sans-serif";

// Status color mapping for prediction states.
export const STATUS = {
  queued: { label: "queued", color: "#c9a15a", bg: "rgba(201,161,90,0.10)", bd: "rgba(201,161,90,0.4)" },
  running: { label: "processing", color: "#6f8fb0", bg: "rgba(111,143,176,0.10)", bd: "rgba(111,143,176,0.4)" },
  completed: { label: "succeeded", color: "#7f9e6b", bg: "rgba(127,158,107,0.10)", bd: "rgba(127,158,107,0.4)" },
  failed: { label: "failed", color: "#c07a6b", bg: "rgba(192,122,107,0.10)", bd: "rgba(192,122,107,0.4)" },
} as const;
