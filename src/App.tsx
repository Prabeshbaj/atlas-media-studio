import { Sidebar } from "./components/Sidebar";
import { ModelsScreen } from "./components/ModelsScreen";
import { ConsoleScreen } from "./components/ConsoleScreen";
import { JobsScreen } from "./components/JobsScreen";
import { SettingsScreen } from "./components/SettingsScreen";
import { useMediaStudio } from "./lib/useMediaStudio";
import { MONO, SANS } from "./lib/ui";

export default function App() {
  const studio = useMediaStudio();
  const { screen } = studio;

  const hasKey = !!studio.apiKey;
  const running = studio.jobs.filter((j) => j.status === "running" || j.status === "queued").length;
  const host = studio.baseUrl.replace(/^https?:\/\//, "");
  const maskedKey = hasKey
    ? studio.apiKey.slice(0, 3) + "••••••" + studio.apiKey.slice(-4)
    : "sk-•••• not set";
  const keyStatusLabel = hasKey ? "key set" : "no api key";

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        width: "100%",
        background: "#0b0b0d",
        color: "#e8e6e1",
        fontFamily: SANS,
        fontSize: 14,
        overflow: "hidden",
        letterSpacing: "-0.01em",
      }}
    >
      <Sidebar
        screen={screen}
        setScreen={studio.setScreen}
        running={running}
        hasKey={hasKey}
        keyStatusLabel={keyStatusLabel}
        keyStatusSub={maskedKey}
      />

      <main
        style={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          backgroundColor: "#0b0b0d",
          backgroundImage: "radial-gradient(rgba(255,255,255,0.02) 1px,transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      >
        {/* status strip */}
        <div
          style={{
            height: 30,
            flex: "0 0 30px",
            borderBottom: "1px solid #1a1a1f",
            display: "flex",
            alignItems: "center",
            padding: "0 16px",
            fontFamily: MONO,
            fontSize: 10.5,
            background: "#0c0c0f",
          }}
        >
          <span style={{ color: "var(--accent)" }}>atlas-cloud</span>
          <span style={{ color: "#3f3c36", margin: "0 7px" }}>/</span>
          <span style={{ color: "#8b8880" }}>{screen}</span>
          <span style={{ marginLeft: "auto", color: "#565349" }}>{host}</span>
          <span style={{ color: "#2c2c33", margin: "0 9px" }}>│</span>
          <span
            style={{
              width: 7,
              height: 7,
              flex: "0 0 7px",
              background: hasKey ? "#7f9e6b" : "#c9a15a",
              display: "inline-block",
            }}
          />
          <span style={{ color: "#8b8880", marginLeft: 6 }}>{hasKey ? "authenticated" : "no key"}</span>
        </div>

        {screen === "models" && (
          <ModelsScreen selected={studio.selected} selectModel={studio.selectModel} />
        )}
        {screen === "console" && <ConsoleScreen studio={studio} baseUrl={studio.baseUrl} />}
        {screen === "jobs" && <JobsScreen studio={studio} />}
        {screen === "settings" && <SettingsScreen studio={studio} />}
      </main>
    </div>
  );
}
