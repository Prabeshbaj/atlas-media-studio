import { MONO } from "../lib/ui";
import type { MediaStudio } from "../lib/useMediaStudio";

interface Props {
  studio: MediaStudio;
}

export function SettingsScreen({ studio }: Props) {
  const hasKey = !!studio.apiKey;
  const host = studio.baseUrl.replace(/^https?:\/\//, "");
  const envPreview =
    "ATLASCLOUD_API_KEY=" +
    (hasKey ? studio.apiKey.slice(0, 3) + "••••••••••••" + studio.apiKey.slice(-4) : "sk-xxxxxxxxxxxx") +
    "\nATLASCLOUD_BASE_URL=" +
    studio.baseUrl;

  return (
    <div style={{ flex: 1, overflowY: "auto" }}>
      <div style={{ padding: "24px 30px 20px", borderBottom: "1px solid #1a1a1f" }}>
        <div style={{ fontSize: 20, fontWeight: 600 }}>Settings</div>
        <div style={{ color: "#8b8880", fontSize: 13, marginTop: 4 }}>
          Credentials are stored locally in this browser and sent only to your configured endpoint.
        </div>
      </div>

      <div style={{ padding: "24px 30px", maxWidth: 640, display: "flex", flexDirection: "column", gap: 22 }}>
        <div>
          <div style={{ fontFamily: MONO, fontSize: 12.5, marginBottom: 5 }}>api_key</div>
          <div style={{ color: "#8b8880", fontSize: 12, marginBottom: 11 }}>
            Sent as <span style={{ fontFamily: MONO, color: "#b6b2a9" }}>Authorization: Bearer</span>, exported as{" "}
            <span style={{ fontFamily: MONO, color: "#b6b2a9" }}>ATLASCLOUD_API_KEY</span>. Generate one at
            console.atlascloud.ai.
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              type={studio.showKey ? "text" : "password"}
              placeholder="sk-..."
              value={studio.apiKeyDraft}
              onChange={(e) => studio.setApiKeyDraft(e.target.value)}
              style={{
                flex: 1,
                background: "#0a0a0c",
                border: "1px solid #2a2a31",
                color: "#e8e6e1",
                padding: "11px 13px",
                fontSize: 13,
                fontFamily: MONO,
                outline: "none",
              }}
            />
            <button
              onClick={studio.toggleShowKey}
              style={{
                background: "transparent",
                border: "1px solid #2a2a31",
                color: "#8b8880",
                fontFamily: MONO,
                fontSize: 11.5,
                padding: "0 14px",
                cursor: "pointer",
              }}
            >
              {studio.showKey ? "hide" : "show"}
            </button>
          </div>
        </div>

        <div>
          <div style={{ fontFamily: MONO, fontSize: 12.5, marginBottom: 5 }}>base_url</div>
          <div style={{ color: "#8b8880", fontSize: 12, marginBottom: 11 }}>
            OpenAI-compatible gateway. Media models submit here, then poll{" "}
            <span style={{ fontFamily: MONO, color: "#b6b2a9" }}>GET /model/{"{id}"}</span> until{" "}
            <span style={{ color: "var(--accent)" }}>succeeded</span>.
          </div>
          <input
            value={studio.baseUrlDraft}
            onChange={(e) => studio.setBaseUrlDraft(e.target.value)}
            style={{
              width: "100%",
              background: "#0a0a0c",
              border: "1px solid #2a2a31",
              color: "#e8e6e1",
              padding: "11px 13px",
              fontSize: 13,
              fontFamily: MONO,
              outline: "none",
            }}
          />
        </div>

        <div style={{ border: "1px solid #1c1c21", background: "#0a0a0c" }}>
          <div
            style={{
              padding: "8px 12px",
              borderBottom: "1px solid #1c1c21",
              background: "#0e0e11",
              fontFamily: MONO,
              fontSize: 10.5,
              color: "#8b8880",
            }}
          >
            .env
          </div>
          <pre
            style={{
              margin: 0,
              padding: 12,
              fontFamily: MONO,
              fontSize: 11.5,
              lineHeight: 1.7,
              color: "#a3a099",
              whiteSpace: "pre-wrap",
              wordBreak: "break-all",
            }}
          >
            {envPreview}
          </pre>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
          <span
            style={{
              width: 7,
              height: 7,
              flex: "0 0 7px",
              background: hasKey ? "#7f9e6b" : "#c9a15a",
              display: "inline-block",
            }}
          />
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: MONO, fontSize: 12, color: hasKey ? "#7f9e6b" : "#c9a15a" }}>
              {hasKey ? "key set" : "no api key"}
            </div>
            <div style={{ fontFamily: MONO, fontSize: 10.5, color: "#565349", marginTop: 2 }}>
              {hasKey ? "authenticated · " + host : "requests will fail until a key is set"}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, borderTop: "1px solid #1a1a1f", paddingTop: 18 }}>
          <button
            onClick={studio.saveSettings}
            style={{
              background: "var(--accent)",
              border: "none",
              color: "#0b0b0d",
              fontFamily: MONO,
              fontSize: 12.5,
              fontWeight: 600,
              padding: "10px 17px",
              cursor: "pointer",
            }}
          >
            save
          </button>
          {hasKey && (
            <button
              onClick={studio.clearKey}
              style={{
                background: "transparent",
                border: "1px solid #2a2a31",
                color: "#8b8880",
                fontFamily: MONO,
                fontSize: 12.5,
                padding: "10px 15px",
                cursor: "pointer",
              }}
            >
              remove key
            </button>
          )}
          {studio.savedFlash && (
            <span style={{ fontFamily: MONO, fontSize: 12, color: "var(--accent)" }}>✓ saved</span>
          )}
        </div>
      </div>
    </div>
  );
}
