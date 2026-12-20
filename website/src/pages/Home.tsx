import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  AudioLines,
  Download,
  Gauge,
  Layers,
  ListMusic,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Meta } from "../components/Meta";
import { Terminal } from "../components/Terminal";
import { EngineDemo } from "../components/EngineDemo";
import { PrivacyFlow } from "../components/PrivacyFlow";
import { QuickLauncher } from "../components/QuickLauncher";
import { Command } from "../components/Command";
import {
  BOT_HANDLE,
  REPO,
  TELEGRAM_BOT,
  VERSION,
  installLinux,
  installMacos,
  installWindows,
} from "../config";
import { FALLBACK_RELEASE, fetchLatestRelease } from "../release";
import { External } from "../App";

const FEATURE_HIGHLIGHTS = [
  {
    icon: Gauge,
    title: "8x Parallel Speed + Live % Meter",
    desc: "Concurrent fragment downloads with 10MB chunks and a genuine real-time Telegram progress bar showing %, speed, and ETA.",
  },
  {
    icon: AudioLines,
    title: "64–320 kbps MP3 & FLAC / WAV",
    desc: "Choose your exact bitrate or lossless audiophile export per track or permanently in /settings.",
  },
  {
    icon: Sparkles,
    title: "Audio FX Studio",
    desc: "Render Slowed + Reverb, Bass Boost (+8dB), 8D Surround, and Nightcore at 320 kbps via FFmpeg.",
  },
  {
    icon: Layers,
    title: "Album Art, ID3 & BPM / Key",
    desc: "Mutagen embeds front-cover artwork, standardizes ID3v2 tags, and detects tempo (BPM) & musical key.",
  },
  {
    icon: ListMusic,
    title: "Discography, Playlists & Batch",
    desc: "Browse full artist discographies (/artist), build personal playlists (/playlist), and queue multi-song batch downloads.",
  },
  {
    icon: ShieldCheck,
    title: "Rust Axum Open Web Portal",
    desc: "Compiled single-binary Rust + Axum + Tokio web server embedding this React 19 + TypeScript site for open internet hosting.",
  },
];

export default function Home() {
  const [release, setRelease] = useState(FALLBACK_RELEASE);

  useEffect(() => {
    const controller = new AbortController();
    void fetchLatestRelease(controller.signal).then((r) => {
      if (!controller.signal.aborted) setRelease(r);
    });
    return () => controller.abort();
  }, []);

  return (
    <div style={{ paddingTop: "48px" }}>
      <Meta
        title="SS Retro Bot — Your music. Your library. Full fidelity."
        description="Multi-provider Telegram music discovery and high-fidelity audio delivery platform with 320 kbps MP3, FLAC/WAV, Audio FX Studio, and Rust Axum web portal."
      />

      {/* Hero Section */}
      <section className="container" style={{ marginBottom: "64px" }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "12px",
            marginBottom: "18px",
          }}
        >
          <External
            href={release.url}
            className=""
          >
            <span
              style={{
                fontSize: "12px",
                fontWeight: 700,
                padding: "5px 12px",
                borderRadius: "999px",
                background: "color-mix(in srgb, var(--accent) 16%, transparent)",
                color: "var(--accent)",
                border: "1px solid color-mix(in srgb, var(--accent) 35%, transparent)",
                display: "inline-block",
              }}
            >
              {release.version} • Rust Web + Telegram + CLI
            </span>
          </External>
          <span className="muted" style={{ fontSize: "13px" }}>
            Open source on{" "}
            <External href={REPO} className="underline">
              Subhra-Rr/SS-Retro-Bot
            </External>
          </span>
        </div>

        <h1
          style={{
            fontSize: "clamp(38px, 6vw, 68px)",
            maxWidth: "920px",
            marginBottom: "20px",
          }}
        >
          Built for music.
          <br />
          <span style={{ color: "var(--lilac)" }}>Zero bloatware.</span>{" "}
          <span style={{ color: "var(--accent)" }}>Full fidelity.</span>
        </h1>

        <p
          className="muted"
          style={{
            fontSize: "clamp(16px, 2vw, 19px)",
            maxWidth: "700px",
            marginBottom: "28px",
          }}
        >
          <strong>SS Retro Bot</strong> combines a 6-provider Telegram music
          engine (320 kbps MP3, lossless FLAC/WAV, Audio FX Studio, live download
          meter) with an open <strong>Rust + Axum + React 19</strong> web
          portal.
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
          <External href={TELEGRAM_BOT} className="btn-primary">
            <Send size={16} />
            <span>Open {BOT_HANDLE} on Telegram</span>
          </External>
          <Link to="/download" className="btn-secondary">
            <Download size={16} />
            <span>Self-Host &amp; Deploy</span>
          </Link>
          <Link to="/docs" className="btn-secondary">
            <span>Read Documentation</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        <QuickLauncher />

        {/* 1-Line Zero-Git CLI Installers for Windows, Linux, macOS */}
        <div className="panel" style={{ marginTop: "20px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "8px",
              marginBottom: "14px",
            }}
          >
            <div>
              <strong style={{ fontSize: "16px" }}>
                Install <code>ss-retro</code> CLI on Any Laptop or Desktop
              </strong>
              <p className="muted" style={{ fontSize: "13px", marginTop: "4px" }}>
                No <code>git clone</code> required — paste one command in your
                terminal, then type <code>ss-retro</code>.
              </p>
            </div>
            <Link to="/download" className="btn-secondary">
              <span>Full OS Guide</span>
              <ArrowRight size={14} />
            </Link>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "12px" }}>
            <Command label="Windows (Command Prompt / PowerShell)" code={installWindows} />
            <Command label="Linux (Terminal)" code={installLinux} />
            <Command label="macOS (Terminal)" code={installMacos} />
          </div>
        </div>
      </section>

      {/* Panoramic Workspace: Terminal + Bot Identity Card */}
      <section className="container" style={{ marginBottom: "64px" }}>
        <div className="sage-workspace">
          <div className="responsive-grid-2">
            <Terminal />

            <div className="panel" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                <img
                  src="/images/bot-avatar.jpg"
                  alt="SS Retro Bot Avatar"
                  width={64}
                  height={64}
                  style={{
                    borderRadius: "16px",
                    objectFit: "cover",
                    border: "1px solid var(--line)",
                  }}
                />
                <div>
                  <h3 style={{ fontSize: "20px" }}>SS Retro Bot</h3>
                  <p className="muted" style={{ fontSize: "13px" }}>
                    {BOT_HANDLE} • 6 Active Music Providers
                  </p>
                </div>
              </div>
              <p className="muted" style={{ fontSize: "14px" }}>
                Search Hindi, Bollywood, Odia, Punjabi, Rock, Retro, and global
                catalogues. Paste any YouTube link for instant conversion or
                switch into Audio FX Studio.
              </p>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "10px",
                  fontSize: "13px",
                }}
              >
                <div
                  style={{
                    padding: "10px 12px",
                    borderRadius: "10px",
                    background: "var(--bg)",
                    border: "1px solid var(--line)",
                  }}
                >
                  <div className="muted" style={{ fontSize: "11px" }}>Max Audio</div>
                  <strong>320 kbps / FLAC</strong>
                </div>
                <div
                  style={{
                    padding: "10px 12px",
                    borderRadius: "10px",
                    background: "var(--bg)",
                    border: "1px solid var(--line)",
                  }}
                >
                  <div className="muted" style={{ fontSize: "11px" }}>Web Runtime</div>
                  <strong>Rust Axum + React</strong>
                </div>
              </div>
              <Link to="/docs/commands" className="btn-secondary" style={{ justifyContent: "center" }}>
                <span>Explore all 20+ Bot Commands</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Architecture & Privacy Comparison */}
      <section className="container" style={{ marginBottom: "72px" }}>
        <span className="eyebrow">Architecture &amp; Control</span>
        <h2 style={{ marginBottom: "14px" }}>Your bot. Your host. Openly rendered.</h2>
        <p className="muted" style={{ maxWidth: "680px", marginBottom: "28px" }}>
          Instead of relying on opaque third-party bots, SS Retro Bot keeps your
          SQLite library, browser cookies, and Rust web portal under your own
          control.
        </p>
        <PrivacyFlow />
      </section>

      {/* Pipeline Engine */}
      <section className="container" style={{ marginBottom: "72px" }}>
        <span className="eyebrow">How It Works</span>
        <h2 style={{ marginBottom: "14px" }}>From query to crystal-clear audio</h2>
        <p className="muted" style={{ maxWidth: "680px", marginBottom: "28px" }}>
          Every search and download runs through a four-stage asynchronous
          pipeline with automatic retries, cover-art embedding, and instant
          Telegram file_id caching.
        </p>
        <EngineDemo />
      </section>

      {/* Feature Grid */}
      <section className="container" style={{ marginBottom: "40px" }}>
        <span className="eyebrow">Capabilities</span>
        <h2 style={{ marginBottom: "28px" }}>Everything shipped in {VERSION}</h2>
        <div className="responsive-grid-cards">
          {FEATURE_HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="panel">
                <div
                  style={{
                    width: "38px",
                    height: "38px",
                    borderRadius: "10px",
                    display: "grid",
                    placeItems: "center",
                    background: "color-mix(in srgb, var(--accent) 14%, transparent)",
                    color: "var(--accent)",
                    marginBottom: "14px",
                  }}
                >
                  <Icon size={20} />
                </div>
                <h3 style={{ fontSize: "18px", marginBottom: "8px" }}>{item.title}</h3>
                <p className="muted" style={{ fontSize: "14px" }}>
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
