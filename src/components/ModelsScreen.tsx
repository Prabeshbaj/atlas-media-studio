import { MODELS, monogram } from "../lib/models";
import { MONO } from "../lib/ui";
import type { Model } from "../lib/types";

interface Props {
  selected: string;
  selectModel: (id: string) => void;
}

function CatalogRow({
  model,
  idx,
  selected,
  onSelect,
}: {
  model: Model;
  idx: number;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      onMouseEnter={(e) => (e.currentTarget.style.background = "#101013")}
      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        gap: 13,
        width: "100%",
        background: "transparent",
        border: 0,
        borderBottom: "1px solid #171a1c",
        padding: "12px 14px",
        cursor: "pointer",
        textAlign: "left",
      }}
    >
      {selected && (
        <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 2, background: "var(--accent)" }} />
      )}
      <span style={{ fontFamily: MONO, fontSize: 10.5, color: "#4c4941", width: 20, flex: "0 0 20px" }}>
        {String(idx + 1).padStart(2, "0")}
      </span>
      <span
        style={{
          width: 26,
          height: 26,
          flex: "0 0 26px",
          border: "1px solid #26262c",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: MONO,
          fontSize: 10.5,
          color: "#b6b2a9",
        }}
      >
        {monogram(model.provider)}
      </span>
      <span style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontWeight: 600, fontSize: 13.5 }}>{model.name}</span>
        {model.featured && (
          <span
            style={{
              fontFamily: MONO,
              fontSize: 9,
              color: "var(--accent)",
              border: "1px solid var(--accent-soft)",
              padding: "1px 4px",
            }}
          >
            ★
          </span>
        )}
      </span>
      <span
        style={{
          fontFamily: MONO,
          fontSize: 11,
          color: "#7d7a71",
          width: 230,
          flex: "0 0 230px",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {model.id}
      </span>
      <span style={{ fontFamily: MONO, fontSize: 11, color: "#565349", width: 120, flex: "0 0 120px" }}>
        {model.provider}
      </span>
      <span
        style={{
          fontFamily: MONO,
          fontSize: 14,
          color: selected ? "var(--accent)" : "#3a3a42",
          width: 14,
          textAlign: "right",
        }}
      >
        {selected ? "●" : "›"}
      </span>
    </button>
  );
}

export function ModelsScreen({ selected, selectModel }: Props) {
  const featured = MODELS.filter((m) => m.featured);
  const videoModels = MODELS.filter((m) => m.modality === "video");
  const imageModels = MODELS.filter((m) => m.modality === "image");

  return (
    <div style={{ flex: 1, overflowY: "auto" }}>
      <div style={{ padding: "24px 30px 20px", borderBottom: "1px solid #1a1a1f" }}>
        <div style={{ fontSize: 21, fontWeight: 600, letterSpacing: "-0.02em" }}>Model catalog</div>
        <div style={{ color: "#8b8880", fontSize: 13, marginTop: 5 }}>
          Seedance 2.0, GPT Image 2 &amp; Nano Banana — image &amp; video generation through one Atlas Cloud key.
        </div>
      </div>

      <div style={{ padding: "22px 30px", maxWidth: 1180 }}>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 10,
            color: "#565349",
            letterSpacing: "0.1em",
            marginBottom: 13,
          }}
        >
          FEATURED
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3,1fr)",
            gap: 0,
            border: "1px solid #1c1c21",
            marginBottom: 32,
          }}
        >
          {featured.map((m) => {
            const isSel = m.id === selected;
            return (
              <button
                key={m.id}
                onClick={() => selectModel(m.id)}
                onMouseEnter={(e) => (e.currentTarget.style.background = "#111115")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "#0e0e11")}
                style={{
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  background: "#0e0e11",
                  borderRight: "1px solid #1c1c21",
                  borderTop: 0,
                  borderBottom: 0,
                  borderLeft: 0,
                  padding: 18,
                  cursor: "pointer",
                  textAlign: "left",
                  minHeight: 200,
                  color: "inherit",
                }}
              >
                {isSel && (
                  <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 2, background: "var(--accent)" }} />
                )}
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      flex: "0 0 40px",
                      border: "1px solid #2a2a31",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: MONO,
                      fontSize: 13,
                      color: "#cfcbc2",
                    }}
                  >
                    {monogram(m.provider)}
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: 15,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {m.name}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 3 }}>
                      <span
                        style={{
                          width: 6,
                          height: 6,
                          flex: "0 0 6px",
                          background: m.modality === "video" ? "#6f8fb0" : "var(--accent)",
                        }}
                      />
                      <span style={{ fontFamily: MONO, fontSize: 10, color: "#8b8880" }}>{m.modality}</span>
                      <span style={{ color: "#3f3c36", fontFamily: MONO, fontSize: 10 }}>·</span>
                      <span
                        style={{
                          fontFamily: MONO,
                          fontSize: 10,
                          color: "#565349",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {m.id}
                      </span>
                    </div>
                  </div>
                </div>
                <div style={{ color: "#a3a099", fontSize: 12.5, lineHeight: 1.55, flex: 1 }}>{m.desc}</div>
                <div
                  style={{
                    fontFamily: MONO,
                    fontSize: 10,
                    color: "#6f6b62",
                    marginTop: 14,
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "4px 0",
                  }}
                >
                  {(m.tags || []).map((t, ix) => (
                    <span key={t}>{(ix ? " · " : "") + t}</span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        <div
          style={{
            fontFamily: MONO,
            fontSize: 10,
            color: "#565349",
            letterSpacing: "0.1em",
            marginBottom: 11,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <span style={{ width: 6, height: 6, background: "#6f8fb0" }} />
          VIDEO · {videoModels.length}
        </div>
        <div style={{ border: "1px solid #1c1c21", marginBottom: 26 }}>
          {videoModels.map((m, i) => (
            <CatalogRow
              key={m.id}
              model={m}
              idx={i}
              selected={m.id === selected}
              onSelect={() => selectModel(m.id)}
            />
          ))}
        </div>

        <div
          style={{
            fontFamily: MONO,
            fontSize: 10,
            color: "#565349",
            letterSpacing: "0.1em",
            marginBottom: 11,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <span style={{ width: 6, height: 6, background: "var(--accent)" }} />
          IMAGE · {imageModels.length}
        </div>
        <div style={{ border: "1px solid #1c1c21" }}>
          {imageModels.map((m, i) => (
            <CatalogRow
              key={m.id}
              model={m}
              idx={i}
              selected={m.id === selected}
              onSelect={() => selectModel(m.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
