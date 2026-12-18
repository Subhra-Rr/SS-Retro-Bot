import { useEffect, useRef, useState } from "react";

interface Scenario {
  id: string;
  label: string;
  command: string;
  steps: { text: string; tone?: "mint" | "lilac" | "peach" | "muted" }[];
}

const SCENARIOS: Scenario[] = [
  {
    id: "download",
    label: "320k MP3",
    command: "/search Arijt Singh Tum Hi Ho",
    steps: [
      { text: "-> Spell-check: 'Arijit Singh Tum Hi Ho'", tone: "lilac" },
      { text: "-> Searching 6 providers concurrently (yt-dlp, iTunes, Jamendo...)", tone: "muted" },
      { text: "-> Selected: Tum Hi Ho [320 kbps MP3] • 8x parallel fragments", tone: "mint" },
      { text: "-> Progress: [▰▰▰▰▰▰▰▰▱▱] 80% • 4.2 MB/s • ETA 1s", tone: "peach" },
      { text: "-> Mutagen: Embedded ID3v2 + APIC Cover Art • ~94 BPM • D Minor", tone: "mint" },
      { text: "-> Delivered to Telegram & indexed in file_id cache.", tone: "mint" },
    ],
  },
  {
    id: "fx",
    label: "Audio FX",
    command: "fx_apply:slowed:yt_La4gIKzB5zk",
    steps: [
      { text: "-> Loading Audio FX Studio [Slowed + Reverb]", tone: "lilac" },
      { text: "-> FFmpeg filter graph: asetrate=44100*0.86, aecho=0.8:0.9:60:0.4", tone: "muted" },
      { text: "-> Rendering 320 kbps studio master...", tone: "peach" },
      { text: "-> Cached as AudioFX:slowed in SQLite", tone: "mint" },
      { text: "-> Sent: Arijit Singh - Tum Hi Ho (Slowed + Reverb).mp3", tone: "mint" },
    ],
  },
  {
    id: "playlist",
    label: "Discography",
    command: "/artist Kishore Kumar",
    steps: [
      { text: "-> Browsing Artist Discography: Kishore Kumar", tone: "lilac" },
      { text: "-> Found 8 top tracks & 4 notable albums (1969–1987)", tone: "muted" },
      { text: "-> /playlist create Golden Retro -> Saved to SQLite", tone: "mint" },
      { text: "-> Batch Queue: 3 tracks selected [☑️ 1, ☑️ 2, ☑️ 4]", tone: "peach" },
      { text: "-> Delivering lossless FLAC / 320k MP3 queue...", tone: "mint" },
    ],
  },
  {
    id: "rust",
    label: "Rust Web",
    command: "cargo run -p ss-retro-web --release -- --port 8080",
    steps: [
      { text: "-> Compiling ss-retro-web v2.0.0 (Axum 0.8 + Tokio 1.43)", tone: "lilac" },
      { text: "-> Embedding website/dist via rust-embed 8.5", tone: "muted" },
      { text: "-> Binding HTTP server on 0.0.0.0:8080", tone: "mint" },
      { text: "-> Routes active: /, /download, /docs, /api/health, /api/features", tone: "peach" },
      { text: "-> Ready for open internet deployment.", tone: "mint" },
    ],
  },
];

export function Terminal() {
  const [tabIdx, setTabIdx] = useState(0);
  const [visibleLines, setVisibleLines] = useState(2);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);

  const scenario = SCENARIOS[tabIdx];

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.15 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setVisibleLines(scenario.steps.length);
      return;
    }
    if (!isVisible) return;

    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setVisibleLines((prev) => {
        if (prev >= scenario.steps.length) {
          setTabIdx((t) => (t + 1) % SCENARIOS.length);
          return 1;
        }
        return prev + 1;
      });
    }, 900);

    return () => window.clearInterval(timer);
  }, [isVisible, scenario.steps.length]);

  function selectTab(index: number) {
    setTabIdx(index);
    setVisibleLines(scenario.steps.length);
  }

  return (
    <div ref={containerRef} className="terminal-frame" aria-label="SS Retro Bot workflow simulation">
      <div className="terminal-topbar">
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div className="terminal-dots" aria-hidden="true">
            <span style={{ background: "#ff5f56" }} />
            <span style={{ background: "#ffbd2e" }} />
            <span style={{ background: "#27c93f" }} />
          </div>
          <span className="t-muted">ss-retro-bot — live simulation</span>
        </div>
        <div className="terminal-tabs" role="tablist" aria-label="Workflow examples">
          {SCENARIOS.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={idx === tabIdx}
              className={`terminal-tab ${idx === tabIdx ? "active" : ""}`}
              onClick={() => selectTab(idx)}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <div className="terminal-body">
        <div>
          <span className="t-mint">$</span>{" "}
          <span style={{ fontWeight: 600 }}>{scenario.command}</span>
        </div>
        {scenario.steps.slice(0, visibleLines).map((step, i) => (
          <div
            key={`${scenario.id}-${i}`}
            className={step.tone ? `t-${step.tone}` : ""}
          >
            {step.text}
          </div>
        ))}
      </div>
    </div>
  );
}
