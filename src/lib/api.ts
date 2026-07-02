// Real Atlas Cloud API client.
//
// Requests go through the Vite dev proxy at `/atlas-api`, which forwards to
// https://api.atlascloud.ai/api/v1 (see vite.config.ts). Proxying keeps calls
// same-origin — no browser CORS errors — while the request paths stay identical
// to the documented endpoints (POST /model/generateImage, GET /model/prediction/{id}).
export const API_BASE = "/atlas-api";
// Asset Library endpoints live on the console host (see vite.config.ts proxy).
export const CONSOLE_BASE = "/atlas-console";

export interface PredictionResult {
  status: "pending" | "processing" | "completed" | "failed" | string;
  outputs?: string[];
  error?: string;
}

function authHeaders(key: string): Record<string, string> {
  return { Authorization: `Bearer ${key}` };
}

async function parseJson(res: Response): Promise<any> {
  return res.json().catch(() => ({}));
}

// Atlas returns errors as { code, msg }; other shapes use error/message. Cover all.
function errMessage(json: any, res: Response, fallback: string): string {
  return json?.msg || json?.error || json?.message || `${fallback} (${res.status})`;
}

// POST to a submit endpoint (generateImage / generateVideo) and return the prediction id.
export async function submitPrediction(
  path: string,
  body: Record<string, unknown>,
  key: string,
): Promise<string> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { ...authHeaders(key), "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await parseJson(res);
  if (!res.ok) {
    throw new Error(errMessage(json, res, "submit failed"));
  }
  const id = json?.data?.id ?? json?.id;
  if (!id) throw new Error("no prediction id in response");
  return String(id);
}

// GET /model/prediction/{id} — poll for status and outputs.
export async function pollPrediction(id: string, key: string): Promise<PredictionResult> {
  const res = await fetch(`${API_BASE}/model/prediction/${id}`, {
    headers: authHeaders(key),
  });
  const json = await parseJson(res);
  if (!res.ok) {
    throw new Error(errMessage(json, res, "poll failed"));
  }
  return (json?.data ?? json) as PredictionResult;
}

// POST /model/uploadMedia — turn a local data URL into a hosted URL usable as image_url.
export async function uploadMedia(dataUrl: string, key: string): Promise<string> {
  const blob = await (await fetch(dataUrl)).blob();
  const form = new FormData();
  form.append("file", blob, "reference.png");
  const res = await fetch(`${API_BASE}/model/uploadMedia`, {
    method: "POST",
    headers: authHeaders(key),
    body: form,
  });
  const json = await parseJson(res);
  if (!res.ok) {
    throw new Error(errMessage(json, res, "upload failed"));
  }
  // The guide names this `download_url` (a public storage.atlascloud.ai URL);
  // fall back to other shapes just in case.
  const url = json?.download_url ?? json?.data?.download_url ?? json?.url ?? json?.data?.url;
  if (!url) throw new Error("no url in upload response");
  return String(url);
}

// Asset Library — Step 1: register a public URL as an asset. Returns the asset id.
export async function registerAsset(
  url: string,
  type: "Image" | "Video",
  key: string,
): Promise<string> {
  const res = await fetch(`${CONSOLE_BASE}/sd/assets`, {
    method: "POST",
    headers: { ...authHeaders(key), "Content-Type": "application/json" },
    body: JSON.stringify({ type, url }),
  });
  const json = await parseJson(res);
  if (!res.ok) {
    throw new Error(errMessage(json, res, "asset register failed"));
  }
  const id = json?.id ?? json?.data?.id;
  if (!id) throw new Error("no asset id in register response");
  return String(id);
}

// Asset Library — Step 2: fetch an asset's status (Processing → Active).
export async function getAssetStatus(id: string, key: string): Promise<string> {
  const res = await fetch(`${CONSOLE_BASE}/sd/assets/${id}`, {
    headers: authHeaders(key),
  });
  const json = await parseJson(res);
  if (!res.ok) {
    throw new Error(errMessage(json, res, "asset fetch failed"));
  }
  const data = json?.data ?? json;
  return String(data?.status || "");
}
