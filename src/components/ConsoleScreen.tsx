import { monogram, schemaFor } from "../lib/models";
import { MONO, SANS } from "../lib/ui";
import type { MediaStudio } from "../lib/useMediaStudio";
import type { Field } from "../lib/types";

interface Props {
  studio: MediaStudio;
  baseUrl: string;
}

function FieldRow({ field, studio }: { field: Field; studio: MediaStudio }) {
  const value = studio.valFor(field);

  return (
    <div style={{ padding: "18px 26px", borderBottom: "1px solid #17171b" }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 9 }}>
          <span style={{ fontFamily: MONO, fontSize: 12.5, color: "#e8e6e1" }}>{field.label}</span>
          {field.hint && <span style={{ color: "#565349", fontSize: 11 }}>{field.hint}</span>}
        </div>
        {field.type === "slider" && (
          <span style={{ fontFamily: MONO, fontSize: 12.5, color: "var(--accent)" }}>
            {String(value)}
            {field.unit || ""}
          </span>
        )}
      </div>

      {field.type === "text" && (
        <textarea
          placeholder={field.placeholder}
          value={String(value ?? "")}
          onChange={(e) => studio.setParam(field.key, e.target.value)}
          rows={4}
          style={{
            width: "100%",
            background: "#0a0a0c",
            border: "1px solid #2a2a31",
            color: "#e8e6e1",
            padding: "12px 13px",
            fontSize: 13.5,
            lineHeight: 1.55,
            resize: "vertical",
            outline: "none",
            fontFamily: SANS,
          }}
        />
      )}

      {field.type === "slider" && (
        <>
          <div style={{ position: "relative", height: 14, display: "flex", alignItems: "center" }}>
            <div style={{ position: "absolute", left: 0, right: 0, height: 2, background: "#26262c" }} />
            <div
              style={{
                position: "absolute",
                left: 0,
                height: 2,
                background: "var(--accent)",
                width:
                  (((Number(value) - (field.min ?? 0)) / ((field.max ?? 1) - (field.min ?? 0))) * 100) + "%",
                pointerEvents: "none",
              }}
            />
            <input
              type="range"
              min={field.min}
              max={field.max}
              step={field.step}
              value={Number(value)}
              onChange={(e) => studio.setParam(field.key, parseFloat(e.target.value))}
              style={{ position: "relative", width: "100%", margin: 0 }}
            />
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontFamily: MONO,
              fontSize: 9.5,
              color: "#4c4941",
              marginTop: 7,
            }}
          >
            <span>
              {field.min}
              {field.unit || ""}
            </span>
            <span>
              {field.max}
              {field.unit || ""}
            </span>
          </div>
        </>
      )}

      {field.type === "enum" && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {(field.options || []).map((opt) => {
            const on = opt === value;
            return (
              <button
                key={opt}
                onClick={() => studio.setParam(field.key, opt)}
                style={{
                  fontFamily: MONO,
                  fontSize: 12,
                  padding: "6px 12px",
                  cursor: "pointer",
                  background: on ? "var(--accent-dim)" : "#0a0a0c",
                  border: "1px solid " + (on ? "var(--accent-line)" : "#26262c"),
                  color: on ? "var(--accent)" : "#8b8880",
                }}
              >
                {opt}
              </button>
            );
          })}
        </div>
      )}

      {field.type === "toggle" && (
        <button
          onClick={() => studio.setParam(field.key, !value)}
          style={{ display: "flex", alignItems: "center", gap: 10, background: "transparent", border: "none", cursor: "pointer", padding: 0 }}
        >
          <span
            style={{
              width: 18,
              height: 18,
              flex: "0 0 18px",
              border: "1px solid " + (value ? "var(--accent)" : "#2a2a31"),
              background: value ? "var(--accent)" : "transparent",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {value && (
              <span style={{ fontFamily: MONO, fontSize: 11, color: "#0b0b0d", lineHeight: 1 }}>✓</span>
            )}
          </span>
          <span style={{ fontFamily: MONO, fontSize: 12, color: value ? "var(--accent)" : "#8b8880" }}>
            {value ? "true" : "false"}
          </span>
        </button>
      )}

      {field.type === "image" && (
        <>
          {value ? (
            <div style={{ display: "flex", alignItems: "center", gap: 13, background: "#0a0a0c", border: "1px solid #2a2a31", padding: 11 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  flex: "0 0 44px",
                  backgroundImage: `url(${value})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  border: "1px solid #2a2a31",
                }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: MONO, fontSize: 11, color: "var(--accent)" }}>reference attached</div>
                <div style={{ fontFamily: MONO, fontSize: 10.5, color: "#565349", marginTop: 3 }}>
                  encoded → data:image/*;base64
                </div>
              </div>
              <button
                onClick={() => studio.setParam(field.key, null)}
                style={{
                  background: "transparent",
                  border: "1px solid #2a2a31",
                  color: "#8b8880",
                  fontFamily: MONO,
                  fontSize: 11,
                  padding: "6px 10px",
                  cursor: "pointer",
                }}
              >
                remove
              </button>
            </div>
          ) : (
            <div
              onClick={() => studio.pickFile(field.key)}
              onDrop={(e) => studio.handleDrop(e, field.key)}
              onDragOver={(e) => e.preventDefault()}
              onDragEnter={(e) => e.preventDefault()}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--accent-line)")}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#2f2f37")}
              style={{
                border: "1px dashed #2f2f37",
                padding: 22,
                textAlign: "center",
                cursor: "pointer",
                background: "#0a0a0c",
              }}
            >
              <div style={{ fontFamily: MONO, fontSize: 19, color: "#3a3a42", marginBottom: 7 }}>⤓</div>
              <div style={{ fontFamily: MONO, fontSize: 12, color: "#8b8880" }}>
                drop image, or <span style={{ color: "var(--accent)" }}>browse</span>
              </div>
              <div style={{ fontFamily: MONO, fontSize: 10, color: "#4c4941", marginTop: 5 }}>
                png · jpg · webp · ≤ 50mb
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function ConsoleScreen({ studio, baseUrl }: Props) {
  const model = studio.model;
  const fields = schemaFor(model);
  const reqPath = model.modality === "video" ? "/model/generateVideo" : "/model/generateImage";
  const requestJson = JSON.stringify(studio.buildBody(model), null, 2);

  return (
    <div style={{ flex: 1, overflowY: "auto" }}>
      <div
        style={{
          padding: "16px 26px",
          borderBottom: "1px solid #1a1a1f",
          display: "flex",
          alignItems: "center",
          gap: 13,
          position: "sticky",
          top: 0,
          background: "rgba(11,11,13,0.9)",
          backdropFilter: "blur(8px)",
          zIndex: 5,
        }}
      >
        <div
          style={{
            width: 34,
            height: 34,
            flex: "0 0 34px",
            border: "1px solid #2a2a31",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: MONO,
            fontSize: 12,
            color: "#cfcbc2",
          }}
        >
          {monogram(model.provider)}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontWeight: 600, fontSize: 15 }}>{model.name}</span>
            <span
              style={{
                width: 6,
                height: 6,
                flex: "0 0 6px",
                background: model.modality === "video" ? "#6f8fb0" : "var(--accent)",
              }}
            />
            <span style={{ fontFamily: MONO, fontSize: 10, color: "#8b8880" }}>{model.modality}</span>
          </div>
          <div style={{ fontFamily: MONO, fontSize: 10.5, color: "#565349", marginTop: 2 }}>
            POST {baseUrl}
            {reqPath}
          </div>
        </div>
        <button
          onClick={() => studio.setScreen("models")}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#3a3a42")}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#2a2a31")}
          style={{
            background: "transparent",
            border: "1px solid #2a2a31",
            color: "#b6b2a9",
            fontFamily: MONO,
            fontSize: 11.5,
            padding: "8px 13px",
            cursor: "pointer",
          }}
        >
          change
        </button>
      </div>

      <div style={{ display: "flex", gap: 0, alignItems: "stretch", maxWidth: 1180 }}>
        <div style={{ flex: 1, minWidth: 0, borderRight: "1px solid #1a1a1f" }}>
          {fields.map((f) => (
            <FieldRow key={f.key} field={f} studio={studio} />
          ))}
        </div>

        <div style={{ width: 340, flex: "0 0 340px", padding: "18px 22px", display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ border: "1px solid #1c1c21", background: "#0a0a0c" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "9px 12px",
                borderBottom: "1px solid #1c1c21",
                background: "#0e0e11",
              }}
            >
              <span style={{ fontFamily: MONO, fontSize: 10.5, color: "#8b8880" }}>request.json</span>
              <span style={{ fontFamily: MONO, fontSize: 9.5, color: "var(--accent)" }}>POST /api/v1{reqPath}</span>
            </div>
            <pre
              style={{
                margin: 0,
                padding: 13,
                fontFamily: MONO,
                fontSize: 11.5,
                lineHeight: 1.7,
                color: "#a3a099",
                overflowX: "auto",
                maxHeight: 330,
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
              }}
            >
              {requestJson}
            </pre>
          </div>
          <button
            onClick={studio.generate}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 9,
              width: "100%",
              background: "var(--accent)",
              border: "none",
              color: "#0b0b0d",
              fontFamily: MONO,
              fontSize: 13,
              fontWeight: 600,
              padding: 13,
              cursor: "pointer",
              letterSpacing: "0.02em",
            }}
          >
            ▸ generate
          </button>
          <div style={{ fontFamily: MONO, fontSize: 10, color: "#565349", lineHeight: 1.6 }}>
            submit → prediction id
            <br />
            poll GET /model/{"{id}"} · ~2s → succeeded
          </div>
        </div>
      </div>
    </div>
  );
}
