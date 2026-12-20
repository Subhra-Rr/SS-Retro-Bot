import { useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { Monitor, Server, Terminal as TerminalIcon } from "lucide-react";
import { Meta } from "../components/Meta";
import { Command } from "../components/Command";
import {
  REPO,
  VERSION,
  installLinux,
  installMacos,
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

  const platformCommand =
    activePlatform === "windows"
      ? installWindows
      : activePlatform === "macos"
        ? installMacos
        : installLinux;

  const platformLabel =
    activePlatform === "windows"
      ? "Windows — Command Prompt (cmd) or PowerShell"
      : activePlatform === "macos"
        ? "macOS — Terminal (zsh / bash)"
        : "Linux — Terminal (bash / zsh)";

  return (
    <div className="container" style={{ paddingTop: "48px" }}>
      <Meta
        title="Install ss-retro CLI — SS Retro Bot"
        description="Install the animated SS Retro CLI on Windows, Linux, or macOS with a single command — no Git clone required."
      />

      <span className="eyebrow">1-Command CLI Installer • {VERSION}</span>
      <h1 style={{ fontSize: "clamp(34px, 5vw, 54px)", marginBottom: "16px" }}>
        Install <code>ss-retro</code> in One Command
      </h1>
      <p className="muted" style={{ maxWidth: "720px", marginBottom: "28px" }}>
        Suggested for your OS: <strong>{suggested.toUpperCase()}</strong>. No{" "}
        <code>git clone</code> required — copy the command for your OS, paste it
        into your Command Prompt or Terminal, and then type{" "}
        <code>ss-retro</code>. Source:{" "}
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
          <span>Windows (cmd / PowerShell)</span>
        </Link>
        <Link
          to="/download/linux"
          className={activePlatform === "linux" ? "btn-primary" : "btn-secondary"}
        >
          <TerminalIcon size={16} />
          <span>Linux (Terminal)</span>
        </Link>
        <Link
          to="/download/macos"
          className={activePlatform === "macos" ? "btn-primary" : "btn-secondary"}
        >
          <Server size={16} />
          <span>macOS (Terminal)</span>
        </Link>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "24px" }}>
        <div className="panel">
          <h2 style={{ fontSize: "24px", marginBottom: "10px" }}>
            1. Copy &amp; Paste into {activePlatform.toUpperCase()}
          </h2>
          <p className="muted" style={{ marginBottom: "18px", fontSize: "14px" }}>
            Automatically downloads SS Retro Studio, sets up Python + audio
            dependencies with live progress, stores files in your user folder,
            and registers the global <code>ss-retro</code> command. Requires
            Python 3.11+ and FFmpeg.
          </p>
          <Command label={platformLabel} code={platformCommand} />
        </div>

        <div className="panel">
          <h2 style={{ fontSize: "24px", marginBottom: "10px" }}>
            2. All 3 OS Install Commands
          </h2>
          <div style={{ display: "grid", gap: "16px", marginTop: "14px" }}>
            <Command label="Windows (Command Prompt or PowerShell)" code={installWindows} />
            <Command label="Linux (bash / zsh)" code={installLinux} />
            <Command label="macOS (Terminal)" code={installMacos} />
          </div>
        </div>

        <div className="panel">
          <h2 style={{ fontSize: "24px", marginBottom: "10px" }}>
            3. Rust Axum + React Open Web Portal (Developers)
          </h2>
          <p className="muted" style={{ marginBottom: "18px", fontSize: "14px" }}>
            Build the React 19 frontend and embed it into the single-binary{" "}
            <code>ss-retro-web</code> Rust Axum server.
          </p>
          <Command label="Build & Run Rust Axum Server" code={rustWebRun} />
        </div>
      </div>
    </div>
  );
}
