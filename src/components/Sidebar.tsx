import { MONO } from "../lib/ui";
import type { Screen } from "../lib/types";

interface Props {
  screen: Screen;
  setScreen: (s: Screen) => void;
  running: number;
  hasKey: boolean;
  keyStatusLabel: string;
  keyStatusSub: string;
}

const NAV: { key: Screen; label: string }[] = [
  { key: "models", label: "models" },
  { key: "console", label: "console" },
  { key: "jobs", label: "jobs" },
  { key: "settings", label: "settings" },
];

export function Sidebar({
  screen,
  setScreen,
  running,
  hasKey,
  keyStatusLabel,
  keyStatusSub,
}: Props) {
  return (
    <aside
      style={{
        width: 220,
        flex: "0 0 220px",
        background: "#0d0d10",
        borderRight: "1px solid #1a1a1f",
        display: "flex",
        flexDirection: "column",
        padding: 0,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "16px 15px",
          borderBottom: "1px solid #1a1a1f",
        }}
      >
        <div
          style={{
            width: 26,
            height: 26,
            border: "1px solid var(--accent)",
            color: "var(--accent)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 600,
            fontSize: 11,
            fontFamily: MONO,
          }}
        >
          AC
        </div>
        <div style={{ lineHeight: 1.1 }}>
          <div style={{ fontWeight: 600, fontSize: 14 }}>Atlas Cloud</div>
          <div style={{ fontFamily: MONO, fontSize: 9.5, color: "#565349", letterSpacing: "0.04em" }}>
            media console
          </div>
        </div>
      </div>

      <div
        style={{
          fontFamily: MONO,
          fontSize: 9.5,
          color: "#565349",
          letterSpacing: "0.12em",
          padding: "16px 15px 8px",
        }}
      >
        NAVIGATION
      </div>

      <nav style={{ display: "flex", flexDirection: "column" }}>
        {NAV.map((n) => {
          const active = screen === n.key;
          const showCount = n.key === "jobs" && running > 0;
          return (
            <button
              key={n.key}
              onClick={() => setScreen(n.key)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                width: "100%",
                textAlign: "left",
                background: active ? "#141418" : "transparent",
                border: 0,
                color: active ? "#e8e6e1" : "#8b8880",
                padding: "10px 15px",
                cursor: "pointer",
              }}
            >
              <span
                style={{
                  width: 2,
                  height: 13,
                  flex: "0 0 2px",
                  background: active ? "var(--accent)" : "transparent",
                }}
              />
              <span style={{ fontFamily: MONO, fontSize: 12.5 }}>{n.label}</span>
              {showCount && (
                <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 11, color: "var(--accent)" }}>
                  ({running})
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div style={{ marginTop: "auto", padding: "13px 15px", borderTop: "1px solid #1a1a1f" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: MONO, fontSize: 11 }}>
          <span
            style={{
              width: 7,
              height: 7,
              flex: "0 0 7px",
              background: hasKey ? "#7f9e6b" : "#c9a15a",
              display: "inline-block",
            }}
          />
          <span style={{ color: hasKey ? "#7f9e6b" : "#c9a15a" }}>{keyStatusLabel}</span>
        </div>
        <div style={{ fontFamily: MONO, fontSize: 10, color: "#565349", marginTop: 6, wordBreak: "break-all" }}>
          {keyStatusSub}
        </div>
      </div>
    </aside>
  );
}
