import { useCallback, useEffect, useRef, useState } from "react";
import {
  MODELS,
  blocks,
  buildRequestBody,
  randId,
  schemaFor,
} from "./models";
import {
  getAssetStatus,
  pollPrediction,
  registerAsset,
  submitPrediction,
  uploadMedia,
} from "./api";
import type {
  Field,
  Job,
  Model,
  ParamValue,
  ParamValues,
  Screen,
} from "./types";

const DEFAULT_BASE_URL = "https://api.atlascloud.ai/api/v1";
const NO_KEY_ERROR = "No API key set — add one in Settings.";

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export interface MediaStudio {
  screen: Screen;
  setScreen: (s: Screen) => void;
  selected: string;
  model: Model;

  // console / params
  valFor: (field: Field) => ParamValue;
  setParam: (key: string, value: ParamValue) => void;
  pickFile: (key: string) => void;
  handleDrop: (e: React.DragEvent, key: string) => void;
  selectModel: (id: string) => void;
  buildBody: (model: Model) => Record<string, unknown>;

  // jobs
  jobs: Job[];
  generate: () => void;
  cancelJob: (key: string) => void;
  removeJob: (key: string) => void;
  rerun: (job: Job) => void;
  clearDone: () => void;

  // settings
  apiKey: string;
  baseUrl: string;
  apiKeyDraft: string;
  baseUrlDraft: string;
  showKey: boolean;
  savedFlash: boolean;
  setApiKeyDraft: (v: string) => void;
  setBaseUrlDraft: (v: string) => void;
  toggleShowKey: () => void;
  saveSettings: () => void;
  clearKey: () => void;
}

export function useMediaStudio(): MediaStudio {
  const [screen, setScreen] = useState<Screen>("models");
  const [selected, setSelected] = useState<string>("bytedance/seedance-2.0");
  const [paramValues, setParamValues] = useState<ParamValues>({});
  const [jobs, setJobs] = useState<Job[]>([]);

  const [apiKey, setApiKey] = useState("");
  const [baseUrl, setBaseUrl] = useState(DEFAULT_BASE_URL);
  const [apiKeyDraft, setApiKeyDraft] = useState("");
  const [baseUrlDraft, setBaseUrlDraft] = useState(DEFAULT_BASE_URL);
  const [showKey, setShowKey] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);

  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Live poll timers keyed by job, so they can be cancelled/cleaned up.
  const pollTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  // Jobs the user cancelled/removed mid-flight — polling loops bail when a key is here.
  const cancelledJobs = useRef<Set<string>>(new Set());
  const counterRef = useRef(0);

  // Hydrate credentials from localStorage.
  useEffect(() => {
    try {
      const k = localStorage.getItem("atlas_key");
      const b = localStorage.getItem("atlas_base");
      if (k) {
        setApiKey(k);
        setApiKeyDraft(k);
      }
      if (b) {
        setBaseUrl(b);
        setBaseUrlDraft(b);
      }
    } catch {
      /* ignore */
    }
  }, []);

  // Clean up any live poll timers on unmount.
  useEffect(() => {
    const live = pollTimers.current;
    return () => {
      live.forEach((t) => clearTimeout(t));
      if (flashTimer.current) clearTimeout(flashTimer.current);
    };
  }, []);

  const model = MODELS.find((m) => m.id === selected) || MODELS[0];

  const valFor = useCallback(
    (field: Field): ParamValue => {
      const v = (paramValues[selected] || {})[field.key];
      return v === undefined ? field.default : v;
    },
    [paramValues, selected],
  );

  const setParam = useCallback(
    (key: string, value: ParamValue) => {
      setParamValues((s) => ({
        ...s,
        [selected]: { ...(s[selected] || {}), [key]: value },
      }));
    },
    [selected],
  );

  const pickFile = useCallback(
    (key: string) => {
      const inp = document.createElement("input");
      inp.type = "file";
      inp.accept = "image/*";
      inp.onchange = () => {
        const file = inp.files?.[0];
        if (!file) return;
        const rd = new FileReader();
        rd.onload = () => setParam(key, rd.result as string);
        rd.readAsDataURL(file);
      };
      inp.click();
    },
    [setParam],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent, key: string) => {
      e.preventDefault();
      const file = e.dataTransfer && e.dataTransfer.files[0];
      if (!file || !file.type.startsWith("image/")) return;
      const rd = new FileReader();
      rd.onload = () => setParam(key, rd.result as string);
      rd.readAsDataURL(file);
    },
    [setParam],
  );

  const selectModel = useCallback((id: string) => {
    setSelected(id);
    setScreen("console");
  }, []);

  const valForModel = useCallback(
    (modelId: string, field: Field): ParamValue => {
      const v = (paramValues[modelId] || {})[field.key];
      return v === undefined ? field.default : v;
    },
    [paramValues],
  );

  // Snapshot the current parameter values for a model (defaults included).
  const collectParams = useCallback(
    (m: Model): Record<string, ParamValue> => {
      const p: Record<string, ParamValue> = {};
      schemaFor(m).forEach((f) => {
        p[f.key] = valForModel(m.id, f);
      });
      return p;
    },
    [valForModel],
  );

  // The exact request body that would be POSTed — used for the request.json preview.
  const buildBody = useCallback((m: Model): Record<string, unknown> => {
    const placeholder =
      m.modality === "video"
        ? "asset://<pending-upload>"
        : "https://storage.atlascloud.ai/<uploaded>";
    return buildRequestBody(m, collectParams(m), placeholder);
  }, [collectParams]);

  // Patch a single job in place by key.
  const patchJob = useCallback((jobKey: string, patch: Partial<Job>) => {
    setJobs((s) => s.map((j) => (j.key === jobKey ? { ...j, ...patch } : j)));
  }, []);

  // Drive a real prediction: (optional) upload reference → submit → poll until done.
  const runRealJob = useCallback(
    (jobKey: string, m: Model, params: Record<string, ParamValue>, key: string) => {
      const isVideo = m.modality === "video";
      const interval = isVideo ? 5000 : 2500; // video renders take longer
      const maxPolls = isVideo ? 80 : 60; // ~6–7 min video / ~2.5 min image ceiling

      const scheduleTick = (id: string, polls: number) => {
        const t = setTimeout(async () => {
          if (cancelledJobs.current.has(jobKey)) return;
          try {
            const r = await pollPrediction(id, key);
            if (cancelledJobs.current.has(jobKey)) return;
            const status = String(r.status || "").toLowerCase();
            if (["completed", "succeeded", "success"].includes(status)) {
              patchJob(jobKey, {
                status: "completed",
                progress: 100,
                outputs: r.outputs || [],
              });
              pollTimers.current.delete(jobKey);
              return;
            }
            if (["failed", "error", "canceled", "cancelled"].includes(status)) {
              patchJob(jobKey, { status: "failed", error: r.error || "generation failed" });
              pollTimers.current.delete(jobKey);
              return;
            }
            const next = polls + 1;
            if (next >= maxPolls) {
              patchJob(jobKey, { status: "failed", error: "timed out waiting for result" });
              pollTimers.current.delete(jobKey);
              return;
            }
            // No real progress signal from the API — creep the bar toward 92%.
            patchJob(jobKey, { progress: Math.min(92, 30 + next * (isVideo ? 3 : 5)) });
            scheduleTick(id, next);
          } catch (e) {
            patchJob(jobKey, { status: "failed", error: (e as Error).message });
            pollTimers.current.delete(jobKey);
          }
        }, interval);
        pollTimers.current.set(jobKey, t);
      };

      void (async () => {
        try {
          patchJob(jobKey, { status: "running", progress: 8 });
          let reference: string | null = null;

          // Reference image handling differs by modality:
          //   • video → Asset Library: upload → register → poll until Active → asset://<id>
          //   • image → simply upload and use the returned public URL as image_url
          if (params.image_url) {
            const downloadUrl = await uploadMedia(String(params.image_url), key);
            if (cancelledJobs.current.has(jobKey)) return;
            patchJob(jobKey, { progress: 14 });

            if (isVideo) {
              const assetId = await registerAsset(downloadUrl, "Image", key);
              if (cancelledJobs.current.has(jobKey)) return;
              patchJob(jobKey, { progress: 18 });

              let active = false;
              for (let i = 0; i < 40; i++) {
                if (cancelledJobs.current.has(jobKey)) return;
                const status = (await getAssetStatus(assetId, key)).toLowerCase();
                if (status === "active") {
                  active = true;
                  break;
                }
                if (status === "failed" || status === "error") {
                  throw new Error("reference asset processing failed");
                }
                await sleep(1500);
              }
              if (!active) throw new Error("reference asset did not become active in time");
              reference = `asset://${assetId}`;
            } else {
              reference = downloadUrl;
            }
            patchJob(jobKey, { progress: 26 });
          }

          const body = buildRequestBody(m, params, reference);
          const path = isVideo ? "/model/generateVideo" : "/model/generateImage";
          const id = await submitPrediction(path, body, key);
          if (cancelledJobs.current.has(jobKey)) return;
          patchJob(jobKey, { jobId: id, progress: 32 });
          scheduleTick(id, 0);
        } catch (e) {
          patchJob(jobKey, { status: "failed", error: (e as Error).message });
        }
      })();
    },
    [patchJob],
  );

  const makeJob = useCallback(
    (m: Model, n: number, input: Record<string, ParamValue>): Job => {
      const prompt = (String(input.prompt || "")).trim() || "untitled generation";
      const id = randId();
      const isVideo = m.modality === "video";
      const args = (
        isVideo
          ? [
              `resolution=${input.resolution}`,
              `aspect_ratio=${input.aspect_ratio}`,
              `duration=${input.duration}s`,
              input.seed ? `seed=${input.seed}` : null,
              input.enable_prompt_expansion ? "prompt_expansion=on" : null,
            ]
          : [
              `aspect_ratio=${input.aspect_ratio}`,
              `resolution=${input.resolution}`,
              `num_images=${input.num_images}`,
              `output_format=${input.output_format}`,
              input.seed ? `seed=${input.seed}` : null,
            ]
      ).filter(Boolean) as string[];
      return {
        key: "job" + n,
        jobId: id,
        modelName: m.name,
        modelId: m.id,
        modality: m.modality,
        prompt,
        args,
        outLabel: isVideo
          ? "video · " + input.resolution + " · " + input.aspect_ratio
          : "image · " + input.resolution + " · " + input.aspect_ratio,
        filename:
          id.slice(0, 10) + (isVideo ? ".mp4" : "." + (input.output_format || "png")),
        timecode: "0:" + String(input.duration || 5).padStart(2, "0"),
        status: "queued",
        progress: 0,
        ts: Date.now(),
        input,
      };
    },
    [],
  );

  const generate = useCallback(() => {
    const params = collectParams(model);
    const n = counterRef.current + 1;
    counterRef.current = n;
    const job = makeJob(model, n, params);
    setJobs((s) => [job, ...s]);
    setScreen("jobs");
    if (!apiKey) {
      patchJob(job.key, { status: "failed", error: NO_KEY_ERROR });
      return;
    }
    runRealJob(job.key, model, params, apiKey);
  }, [collectParams, makeJob, model, apiKey, patchJob, runRealJob]);

  const stopJob = useCallback((key: string) => {
    cancelledJobs.current.add(key);
    const t = pollTimers.current.get(key);
    if (t) {
      clearTimeout(t);
      pollTimers.current.delete(key);
    }
    setJobs((s) => s.filter((j) => j.key !== key));
  }, []);

  const cancelJob = stopJob;
  const removeJob = stopJob;

  const rerun = useCallback(
    (job: Job) => {
      const n = counterRef.current + 1;
      counterRef.current = n;
      const nj: Job = {
        ...job,
        key: "job" + n,
        jobId: randId(),
        status: "queued",
        progress: 0,
        outputs: undefined,
        error: undefined,
        ts: Date.now(),
      };
      setJobs((s) => [nj, ...s]);
      const m = MODELS.find((x) => x.id === job.modelId) || model;
      if (!apiKey) {
        patchJob(nj.key, { status: "failed", error: NO_KEY_ERROR });
        return;
      }
      runRealJob(nj.key, m, job.input, apiKey);
    },
    [apiKey, model, patchJob, runRealJob],
  );

  const clearDone = useCallback(() => {
    setJobs((s) => s.filter((j) => j.status !== "completed" && j.status !== "failed"));
  }, []);

  const saveSettings = useCallback(() => {
    const k = apiKeyDraft.trim();
    const b = baseUrlDraft.trim();
    try {
      if (k) localStorage.setItem("atlas_key", k);
      else localStorage.removeItem("atlas_key");
      localStorage.setItem("atlas_base", b);
    } catch {
      /* ignore */
    }
    setApiKey(k);
    setBaseUrl(b);
    setSavedFlash(true);
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setSavedFlash(false), 1800);
  }, [apiKeyDraft, baseUrlDraft]);

  const clearKey = useCallback(() => {
    try {
      localStorage.removeItem("atlas_key");
    } catch {
      /* ignore */
    }
    setApiKey("");
    setApiKeyDraft("");
  }, []);

  const toggleShowKey = useCallback(() => setShowKey((v) => !v), []);

  return {
    screen,
    setScreen,
    selected,
    model,
    valFor,
    setParam,
    pickFile,
    handleDrop,
    selectModel,
    buildBody,
    jobs,
    generate,
    cancelJob,
    removeJob,
    rerun,
    clearDone,
    apiKey,
    baseUrl,
    apiKeyDraft,
    baseUrlDraft,
    showKey,
    savedFlash,
    setApiKeyDraft,
    setBaseUrlDraft,
    toggleShowKey,
    saveSettings,
    clearKey,
  };
}

export { blocks, MODELS, schemaFor };
