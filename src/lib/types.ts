export type Modality = "video" | "image";

export interface Model {
  id: string;
  name: string;
  provider: string;
  modality: Modality;
  featured: boolean;
  desc: string;
  tags?: string[];
  // Real Atlas Cloud model slugs. `text` is the text→(image|video) endpoint;
  // `image` is the variant used when a reference/input image is attached.
  slugs: { text: string; image: string };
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

export type JobStatus = "queued" | "running" | "completed" | "failed";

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
  // The raw parameter values this job was submitted with (for faithful re-run).
  input: Record<string, ParamValue>;
  // Populated once the prediction succeeds — the generated media URL(s).
  outputs?: string[];
  // Populated when the prediction (or a request in the flow) fails.
  error?: string;
}

export type Screen = "models" | "console" | "jobs" | "settings";
