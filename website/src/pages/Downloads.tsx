import { useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { Monitor, Server, Terminal as TerminalIcon } from "lucide-react";
import { Meta } from "../components/Meta";
import { Command } from "../components/Command";
import {
  REPO,
  VERSION,
  installLinux,
  installWindows,
  rustWebRun,
} from "../config";
import { External } from "../App";

function detectOs(): "windows" | "linux" | "macos" {
  if (typeof navigator === "undefined") return "windows";
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes("mac")) return "macos";
  if (ua.includes("linux")) return "linux";
  return "windows";
}

export default function Downloads() {
  const { pathname } = useLocation();
  const suggested = useMemo(() => detectOs(), []);

  const activePlatform = pathname.endsWith("/linux")
    ? "linux"
    : pathname.endsWith("/windows")
      ? "windows"
      : pathname.endsWith("/macos")
        ? "macos"
        : suggested;

  return (
    <div className="container" style={{ paddingTop: "48px" }}>
      <Meta
        title="Download & Self-Host — SS Retro Bot"
        description="Install SS Retro Bot on Windows, Linux, or macOS and build the Rust Axum open web portal."
      />

      <span className="eyebrow">Self-Host &amp; Deploy • {VERSION}</span>
      <h1 style={{ fontSize: "clamp(34px, 5vw, 54px)", marginBottom: "16px" }}>
        Run SS Retro Bot &amp; the Rust Web Portal
      </h1>
      <p className="muted" style={{ maxWidth: "700px", marginBottom: "28px" }}>
        Suggested for your browser: <strong>{suggested.toUpperCase()}</strong>.
        Choose a platform below to copy the exact setup commands from{" "}
        <External href={REPO} className="underline">
          {REPO}
        </External>
        .
      </p>

      {/* Platform Switcher */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "32px" }}>
        <Link
          to="/download/windows"
          className={activePlatform === "windows" ? "btn-primary" : "btn-secondary"}
        >
          <Monitor size={16} />
          <span>Windows (x86_64)</span>
        </Link>
        <Link
          to="/download/linux"
          className={activePlatform === "linux" ? "btn-primary" : "btn-secondary"}
        >
          <TerminalIcon size={16} />
          <span>Linux (x86_64)</span>
        </Link>
        <Link
          to="/download/macos"
          className={activePlatform === "macos" ? "btn-primary" : "btn-secondary"}
        >
          <Server size={16} />
          <span>macOS (Source)</span>
        </Link>
      </div>

      <div style={{ display: "grid", gap: "24px" }}>
        <div className="panel">
          <h2 style={{ fontSize: "24px", marginBottom: "10px" }}>
            1. Bot Runtime Setup ({activePlatform.toUpperCase()})
          </h2>
          <p className="muted" style={{ marginBottom: "18px", fontSize: "14px" }}>
            Requires Python 3.11+, FFmpeg on PATH, and a Telegram Bot Token in{" "}
            <code>.env</code>.
          </p>
          <Command
            label={
              activePlatform === "windows"
                ? "PowerShell (Windows)"
                : "Terminal (Linux / macOS)"
            }
            code={activePlatform === "windows" ? installWindows : installLinux}
          />
        </div>

        <div className="panel">
          <h2 style={{ fontSize: "24px", marginBottom: "10px" }}>
            2. Rust Axum + React Open Web Portal
          </h2>
          <p className="muted" style={{ marginBottom: "18px", fontSize: "14px" }}>
            Build the React 19 frontend and embed it into the single-binary{" "}
            <code>ss-retro-web</code> Rust Axum server, or deploy{" "}
            <code>website/</code> directly to Vercel / Netlify / Cloudflare Pages.
          </p>
          <Command label="Build & Run Rust Axum Server" code={rustWebRun} />
        </div>
      </div>
    </div>
  );
}
