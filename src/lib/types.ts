export type Modality = "video" | "image";

export interface Model {
  id: string;
  name: string;
  provider: string;
  modality: Modality;
  featured: boolean;
  desc: string;
  tags?: string[];
}

export type FieldType = "text" | "image" | "slider" | "enum" | "toggle";

export interface Field {
  key: string;
  type: FieldType;
  label: string;
  hint?: string;
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  options?: string[];
  default: string | number | boolean | null;
}

export type ParamValue = string | number | boolean | null;
export type ParamValues = Record<string, Record<string, ParamValue>>;

export type JobStatus = "queued" | "running" | "completed";

export interface Job {
  key: string;
  jobId: string;
  modelName: string;
  modelId: string;
  modality: Modality;
  prompt: string;
  args: string[];
  outLabel: string;
  filename: string;
  timecode: string;
  status: JobStatus;
  progress: number;
  ts: number;
}

export type Screen = "models" | "console" | "jobs" | "settings";
