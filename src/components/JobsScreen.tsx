import { useEffect, useState } from "react";
import { blocks, timeAgo } from "../lib/models";
import { MONO, STATUS } from "../lib/ui";
import type { MediaStudio } from "../lib/useMediaStudio";
import type { Job } from "../lib/types";

interface Props {
  studio: MediaStudio;
}

interface Preview {
  url: string;
  isVideo: boolean;
  filename: string;
}

// Force a real "save to disk" even for cross-origin CDN URLs: fetch the bytes,
// download the blob, and only fall back to opening a tab if CORS blocks the fetch.
async function downloadMedia(url: string, filename: string) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(String(res.status));
    const blob = await res.blob();
    const objUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = objUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(objUrl), 1000);
  } catch {
    // CORS-blocked or offline — open in a new tab so the user can save manually.
    window.open(url, "_blank", "noopener");
  }
}

function CropMarks() {
  const base = { position: "absolute" as const, width: 8, height: 8 };
  return (
    <>
      <span style={{ ...base, top: 7, left: 7, borderLeft: "1px solid #3d3d45", borderTop: "1px solid #3d3d45" }} />
      <span style={{ ...base, top: 7, right: 7, borderRight: "1px solid #3d3d45", borderTop: "1px solid #3d3d45" }} />
      <span style={{ ...base, bottom: 7, left: 7, borderLeft: "1px solid #3d3d45", borderBottom: "1px solid #3d3d45" }} />
      <span style={{ ...base, bottom: 7, right: 7, borderRight: "1px solid #3d3d45", borderBottom: "1px solid #3d3d45" }} />
    </>
  );
}

function JobCard({
  job,
  studio,
  onOpenPreview,
}: {
  job: Job;
  studio: MediaStudio;
  onOpenPreview: (p: Preview) => void;
}) {
  const st = STATUS[job.status];
  const isVideo = job.modality === "video";
  const isCompleted = job.status === "completed";
  const isFailed = job.status === "failed";
  const isPending = job.status === "queued" || job.status === "running";
  const isRunning = job.status === "running";
  const barColor = st.color;
  const output = job.outputs?.[0];

  return (
    <div
      style={{ border: "1px solid #1c1c21", borderBottom: 0, display: "flex" }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "#0d0d10")}
      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
    >
      {/* render slate */}
      <div
        style={{
          width: 176,
          flex: "0 0 176px",
          borderRight: "1px solid #1c1c21",
          position: "relative",
          minHeight: 160,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          backgroundColor: isVideo ? "#0f1114" : "#131015",
          backgroundImage: "radial-gradient(rgba(255,255,255,0.035) 1px,transparent 1px)",
          backgroundSize: "9px 9px",
        }}
      >
        <CropMarks />
        {isCompleted && output && (
          <>
            {isVideo ? (
              <video
                src={output}
                controls
                style={{ maxWidth: "100%", maxHeight: 158, background: "#000" }}
              />
            ) : (
              <img
                src={output}
                alt={job.prompt}
                onClick={() => onOpenPreview({ url: output, isVideo, filename: job.filename })}
                style={{
                  maxWidth: "100%",
                  maxHeight: 158,
                  objectFit: "contain",
                  display: "block",
                  cursor: "zoom-in",
                }}
              />
            )}
            <button
              onClick={() => onOpenPreview({ url: output, isVideo, filename: job.filename })}
              title="expand"
              style={{
                position: "absolute",
                top: 6,
                right: 6,
                zIndex: 2,
                width: 22,
                height: 22,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(11,11,13,0.72)",
                border: "1px solid #2a2a31",
                color: "#c5c1b8",
                fontFamily: MONO,
                fontSize: 12,
                lineHeight: 1,
                cursor: "pointer",
              }}
            >
              ⤢
            </button>
          </>
        )}
        {isCompleted && !output && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <div style={{ fontFamily: MONO, fontSize: 10, color: "#b6b2a9" }}>{job.outLabel}</div>
            <div style={{ fontFamily: MONO, fontSize: 9.5, color: "#565349" }}>no output url</div>
          </div>
        )}
        {isFailed && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, position: "relative", zIndex: 1 }}>
            <div style={{ fontFamily: MONO, fontSize: 18, color: STATUS.failed.color }}>×</div>
            <div style={{ fontFamily: MONO, fontSize: 10, color: STATUS.failed.color }}>failed</div>
          </div>
        )}
        {isPending && (
          <>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 9, position: "relative", zIndex: 1 }}>
              <div style={{ fontFamily: MONO, fontSize: 10, color: "#7d7a71" }}>
                {job.status === "queued" ? "in queue" : "rendering"}
              </div>
              <div style={{ fontFamily: MONO, fontSize: 11, letterSpacing: "1px", color: barColor }}>
                {blocks(job.progress)}
              </div>
            </div>
            {isRunning && (
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  height: 22,
                  background: "linear-gradient(rgba(209,119,78,0.14),transparent)",
                  animation: "scan 2.4s linear infinite",
                }}
              />
            )}
          </>
        )}
      </div>

      {/* meta */}
      <div style={{ flex: 1, minWidth: 0, padding: "14px 16px", display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              fontFamily: MONO,
              fontSize: 11,
              color: st.color,
              background: st.bg,
              border: "1px solid " + st.bd,
              padding: "2px 8px",
            }}
          >
            [{st.label}]
          </span>
          <span style={{ fontWeight: 600, fontSize: 13.5 }}>{job.modelName}</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: "#565349" }}>
            {timeAgo(job.ts)}
          </span>
        </div>
        <div style={{ fontFamily: MONO, fontSize: 10, color: "#565349", marginTop: 8 }}>
          id {job.jobId}  ·  model {job.modelId}
        </div>
        <div
          style={{
            color: "#a3a099",
            fontSize: 12.5,
            lineHeight: 1.5,
            marginTop: 9,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {job.prompt}
        </div>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 10.5,
            color: "#6f6b62",
            marginTop: "auto",
            paddingTop: 12,
            display: "flex",
            flexWrap: "wrap",
            gap: "0 12px",
          }}
        >
          {job.args.map((a) => (
            <span key={a}>{a}</span>
          ))}
        </div>

        {isFailed && job.error && (
          <div
            style={{
              fontFamily: MONO,
              fontSize: 11,
              color: STATUS.failed.color,
              marginTop: 12,
              lineHeight: 1.5,
              wordBreak: "break-word",
            }}
          >
            {job.error}
          </div>
        )}

        {isPending && (
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 12 }}>
            <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: "1px", color: barColor }}>
              {blocks(job.progress)}
            </span>
            <span style={{ fontFamily: MONO, fontSize: 11, color: barColor }}>
              {job.status === "queued" ? "queued" : Math.round(job.progress) + "%"}
            </span>
            <button
              onClick={() => studio.cancelJob(job.key)}
              style={{
                marginLeft: "auto",
                background: "transparent",
                border: "none",
                color: "#565349",
                fontFamily: MONO,
                fontSize: 11,
                cursor: "pointer",
              }}
            >
              cancel
            </button>
          </div>
        )}

        {isCompleted && (
          <div style={{ display: "flex", gap: 7, marginTop: 12 }}>
            <button
              onClick={() => output && downloadMedia(output, job.filename)}
              disabled={!output}
              onMouseEnter={(e) => output && (e.currentTarget.style.borderColor = "#3a3a42")}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#2a2a31")}
              style={{
                background: "transparent",
                border: "1px solid #2a2a31",
                color: output ? "#c5c1b8" : "#565349",
                fontFamily: MONO,
                fontSize: 11,
                padding: "6px 11px",
                cursor: output ? "pointer" : "not-allowed",
              }}
            >
              download
            </button>
            <button
              onClick={() => studio.rerun(job)}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#3a3a42")}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#2a2a31")}
              style={{
                background: "transparent",
                border: "1px solid #2a2a31",
                color: "#c5c1b8",
                fontFamily: MONO,
                fontSize: 11,
                padding: "6px 11px",
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              re-run
            </button>
            <button
              onClick={() => studio.removeJob(job.key)}
              style={{
                marginLeft: "auto",
                background: "transparent",
                border: "none",
                color: "#565349",
                fontFamily: MONO,
                fontSize: 11,
                padding: 6,
                cursor: "pointer",
              }}
            >
              dismiss
            </button>
          </div>
        )}

        {isFailed && (
          <div style={{ display: "flex", gap: 7, marginTop: 12 }}>
            <button
              onClick={() => studio.rerun(job)}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#3a3a42")}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#2a2a31")}
              style={{
                background: "transparent",
                border: "1px solid #2a2a31",
                color: "#c5c1b8",
                fontFamily: MONO,
                fontSize: 11,
                padding: "6px 11px",
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              retry
            </button>
            <button
              onClick={() => studio.removeJob(job.key)}
              style={{
                marginLeft: "auto",
                background: "transparent",
                border: "none",
                color: "#565349",
                fontFamily: MONO,
                fontSize: 11,
                padding: 6,
                cursor: "pointer",
              }}
            >
              dismiss
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function JobsScreen({ studio }: Props) {
  const { jobs } = studio;
  const running = jobs.filter((j) => j.status === "running" || j.status === "queued").length;
  const hasJobs = jobs.length > 0;
  const [preview, setPreview] = useState<Preview | null>(null);

  // Close the lightbox on Escape.
  useEffect(() => {
    if (!preview) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreview(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [preview]);

  return (
    <div style={{ flex: 1, overflowY: "auto" }}>
      <div
        style={{
          padding: "16px 26px",
          borderBottom: "1px solid #1a1a1f",
          display: "flex",
          alignItems: "center",
          gap: 12,
          position: "sticky",
          top: 0,
          background: "rgba(11,11,13,0.9)",
          backdropFilter: "blur(8px)",
          zIndex: 5,
        }}
      >
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 17, fontWeight: 600 }}>Predictions</div>
          <div style={{ fontFamily: MONO, fontSize: 11, color: "#8b8880", marginTop: 2 }}>
            {jobs.length === 0 ? "no active predictions" : running + " active · " + jobs.length + " total"}
          </div>
        </div>
        <button
          onClick={() => studio.setScreen("console")}
          style={{
            background: "var(--accent)",
            border: "none",
            color: "#0b0b0d",
            fontFamily: MONO,
            fontSize: 11.5,
            fontWeight: 600,
            padding: "9px 13px",
            cursor: "pointer",
          }}
        >
          + new
        </button>
        {hasJobs && (
          <button
            onClick={studio.clearDone}
            style={{
              background: "transparent",
              border: "1px solid #2a2a31",
              color: "#8b8880",
              fontFamily: MONO,
              fontSize: 11.5,
              padding: "9px 12px",
              cursor: "pointer",
            }}
          >
            clear done
          </button>
        )}
      </div>

      {!hasJobs && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "90px 20px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              width: 50,
              height: 50,
              border: "1px solid #26262c",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: MONO,
              fontSize: 20,
              color: "#3a3a42",
              marginBottom: 16,
            }}
          >
            ◻
          </div>
          <div style={{ fontSize: 15, fontWeight: 600 }}>No predictions yet</div>
          <div style={{ color: "#8b8880", fontSize: 12.5, marginTop: 6, maxWidth: 330 }}>
            Configure a model in the console and submit. Runs stream here as{" "}
            <span style={{ fontFamily: MONO, color: "#8b8880" }}>queued → processing → succeeded</span>.
          </div>
          <button
            onClick={() => studio.setScreen("console")}
            style={{
              marginTop: 18,
              background: "transparent",
              border: "1px solid #2a2a31",
              color: "#e8e6e1",
              fontFamily: MONO,
              fontSize: 12,
              padding: "10px 15px",
              cursor: "pointer",
            }}
          >
            open console
          </button>
        </div>
      )}

      <div style={{ padding: "18px 26px", display: "flex", flexDirection: "column", gap: 0, maxWidth: 1080 }}>
        {jobs.map((j) => (
          <JobCard key={j.key} job={j} studio={studio} onOpenPreview={setPreview} />
        ))}
        {hasJobs && <div style={{ border: "1px solid #1c1c21", height: 0 }} />}
      </div>

      {preview && (
        <div
          onClick={() => setPreview(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 50,
            background: "rgba(6,6,8,0.88)",
            backdropFilter: "blur(4px)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: 40,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, maxWidth: "100%", maxHeight: "100%" }}
          >
            {preview.isVideo ? (
              <video
                src={preview.url}
                controls
                autoPlay
                style={{ maxWidth: "min(1100px, 90vw)", maxHeight: "78vh", background: "#000", border: "1px solid #26262c" }}
              />
            ) : (
              <img
                src={preview.url}
                alt=""
                style={{ maxWidth: "min(1100px, 90vw)", maxHeight: "78vh", objectFit: "contain", border: "1px solid #26262c" }}
              />
            )}
            <div style={{ display: "flex", gap: 9 }}>
              <button
                onClick={() => downloadMedia(preview.url, preview.filename)}
                style={{
                  background: "var(--accent)",
                  border: "none",
                  color: "#0b0b0d",
                  fontFamily: MONO,
                  fontSize: 12,
                  fontWeight: 600,
                  padding: "9px 15px",
                  cursor: "pointer",
                }}
              >
                ↓ download
              </button>
              <button
                onClick={() => setPreview(null)}
                style={{
                  background: "transparent",
                  border: "1px solid #2a2a31",
                  color: "#c5c1b8",
                  fontFamily: MONO,
                  fontSize: 12,
                  padding: "9px 15px",
                  cursor: "pointer",
                }}
              >
                close ✕
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
