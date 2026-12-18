import { useEffect, useRef } from "react";
import gsap from "gsap";
import { CloudOff, Lock, Server, Shield } from "lucide-react";

export function PrivacyFlow() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.from(".arch-lane", {
        y: 12,
        opacity: 0,
        duration: 0.6,
        stagger: 0.15,
        ease: "power2.out",
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
        gap: "20px",
      }}
    >
      <div
        className="arch-lane panel"
        style={{
          borderColor: "color-mix(in srgb, var(--lilac) 40%, var(--line))",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            marginBottom: "12px",
            color: "var(--lilac)",
          }}
        >
          <CloudOff size={20} />
          <h3 style={{ fontSize: "18px" }}>Shared Cloud Bot Proxies</h3>
        </div>
        <p className="muted" style={{ fontSize: "14px", marginBottom: "12px" }}>
          Datacenter IPs frequently trigger YouTube bot challenges, rate limits,
          and third-party queue delays.
        </p>
        <ul
          className="muted"
          style={{
            margin: 0,
            paddingLeft: "18px",
            fontSize: "13px",
            lineHeight: 1.7,
          }}
        >
          <li>Shared IP blocks &amp; CAPTCHA interruptions</li>
          <li>Closed-source adware &amp; bloated emojis</li>
          <li>No control over SQLite history or bitrate</li>
        </ul>
      </div>

      <div
        className="arch-lane panel"
        style={{
          borderColor: "color-mix(in srgb, var(--accent) 55%, var(--line))",
          background: "color-mix(in srgb, var(--accent) 7%, var(--surface))",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            marginBottom: "12px",
            color: "var(--accent)",
          }}
        >
          <Shield size={20} />
          <h3 style={{ fontSize: "18px" }}>
            SS Retro Bot + Rust Open Web Portal
          </h3>
        </div>
        <p className="muted" style={{ fontSize: "14px", marginBottom: "12px" }}>
          Your bot, your SQLite database, and an open Rust Axum + React 19
          website anyone can inspect and self-host.
        </p>
        <ul
          className="muted"
          style={{
            margin: 0,
            paddingLeft: "18px",
            fontSize: "13px",
            lineHeight: 1.7,
          }}
        >
          <li>
            <Lock size={13} style={{ display: "inline", marginRight: 6 }} />
            Local browser cookie bypass &amp; 8x parallel fragments
          </li>
          <li>
            <Server size={13} style={{ display: "inline", marginRight: 6 }} />
            Rust Axum + Tokio static web server (`crates/ss-retro-web`)
          </li>
          <li>Zero bloatware, full ID3 cover art &amp; lossless FLAC/WAV</li>
        </ul>
      </div>
    </div>
  );
}
