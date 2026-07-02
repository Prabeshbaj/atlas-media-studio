import { useCallback, useEffect, useRef, useState } from "react";
import {
  MODELS,
  blocks,
  randId,
  schemaFor,
} from "./models";
import type {
  Field,
  Job,
  JobStatus,
  Model,
  ParamValue,
  ParamValues,
  Screen,
} from "./types";

const DEFAULT_BASE_URL = "https://api.atlascloud.ai/api/v1";
const SIMULATE = true; // Prototype's `simulate` prop — jobs run on a timer.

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
  const timers = useRef<Set<ReturnType<typeof setInterval>>>(new Set());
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

  // Clean up any live simulation timers on unmount.
  useEffect(() => {
    const live = timers.current;
    return () => {
      live.forEach((t) => clearInterval(t));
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

  const buildBody = useCallback(
    (m: Model): Record<string, unknown> => {
      const body: Record<string, unknown> = { model: m.id };
      schemaFor(m).forEach((f) => {
        const v = valForModel(m.id, f);
        if (f.type === "image") {
          if (v) {
            body[f.key] =
              "data:image/png;base64,<" +
              Math.round(String(v).length / 1024) +
              "kb>";
          }
          return;
        }
        if (f.type === "text") {
          body[f.key] = v || "";
          return;
        }
        body[f.key] = v;
      });
      return body;
    },
    [valForModel],
  );

  const runJob = useCallback((key: string) => {
    const start = setTimeout(
      () => {
        setJobs((s) => s.map((j) => (j.key === key ? { ...j, status: "running" } : j)));
        const iv = setInterval(() => {
          setJobs((s) => {
            const next = s.map((j) => {
              if (j.key !== key || j.status !== "running") return j;
              const p = Math.min(100, j.progress + (6 + Math.random() * 11));
              const status: JobStatus = p >= 100 ? "completed" : "running";
              return { ...j, progress: p, status };
            });
            const cur = next.find((j) => j.key === key);
            if (!cur || cur.status !== "running") {
              clearInterval(iv);
              timers.current.delete(iv);
            }
            return next;
          });
        }, 420);
        timers.current.add(iv);
      },
      650 + Math.random() * 500,
    );
    void start;
  }, []);

  const makeJob = useCallback(
    (m: Model, n: number): Job => {
      const schema = schemaFor(m);
      const input: Record<string, ParamValue> = {};
      schema.forEach((f) => {
        input[f.key] = valForModel(m.id, f);
      });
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
      };
    },
    [valForModel],
  );

  const generate = useCallback(() => {
    const n = counterRef.current + 1;
    counterRef.current = n;
    const job = makeJob(model, n);
    setJobs((s) => [job, ...s]);
    setScreen("jobs");
    if (SIMULATE) runJob(job.key);
  }, [makeJob, model, runJob]);

  const cancelJob = useCallback((key: string) => {
    setJobs((s) => s.filter((j) => j.key !== key));
  }, []);

  const removeJob = useCallback((key: string) => {
    setJobs((s) => s.filter((j) => j.key !== key));
  }, []);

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
        ts: Date.now(),
      };
      setJobs((s) => [nj, ...s]);
      if (SIMULATE) runJob(nj.key);
    },
    [runJob],
  );

  const clearDone = useCallback(() => {
    setJobs((s) => s.filter((j) => j.status !== "completed"));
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
