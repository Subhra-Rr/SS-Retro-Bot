import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Disc3, Search, ShieldCheck, Send } from "lucide-react";

const STAGES = [
  {
    key: "discover",
    title: "1. Multi-Provider Discovery",
    detail: "Spell check + blacklist guard across YouTube, iTunes, Jamendo, Internet Archive, Spotify, MusicBrainz.",
    icon: Search,
  },
  {
    key: "extract",
    title: "2. 8x Parallel Extraction",
    detail: "Browser cookie bypass + 10MB chunks + live percentage meter + FLAC/WAV/320k MP3 encoding.",
    icon: Disc3,
  },
  {
    key: "tag",
    title: "3. Mutagen ID3 & Validation",
    detail: "Embeds high-res APIC cover art, BPM & musical key, and enforces Telegram's 50MB safety ceiling.",
    icon: ShieldCheck,
  },
  {
    key: "deliver",
    title: "4. Instant Cache & Delivery",
    detail: "Delivers audio to Telegram, indexes file_id for instant repeats, and suggests similar tracks.",
    icon: Send,
  },
];

export function EngineDemo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [activeStage, setActiveStage] = useState(0);

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setActiveStage(3);
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.2 });
      STAGES.forEach((_, idx) => {
        tl.call(() => setActiveStage(idx))
          .fromTo(
            `.engine-node-${idx}`,
            { y: 4, opacity: 0.85 },
            { y: 0, opacity: 1, duration: 0.45, ease: "power2.out" },
          )
          .to({}, { duration: 1.0 });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="panel">
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "16px",
        }}
      >
        {STAGES.map((stage, idx) => {
          const Icon = stage.icon;
          const active = idx === activeStage;
          return (
            <div
              key={stage.key}
              className={`engine-node-${idx}`}
              style={{
                padding: "18px",
                borderRadius: "14px",
                border: active
                  ? "1px solid var(--accent)"
                  : "1px solid var(--line)",
                background: active
                  ? "color-mix(in srgb, var(--accent) 12%, var(--bg))"
                  : "var(--bg)",
                transition: "border-color 0.25s ease, background 0.25s ease",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  marginBottom: "10px",
                  color: active ? "var(--accent)" : "var(--text)",
                }}
              >
                <Icon size={18} />
                <strong style={{ fontSize: "15px" }}>{stage.title}</strong>
              </div>
              <p className="muted" style={{ fontSize: "13px", lineHeight: 1.55 }}>
                {stage.detail}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
