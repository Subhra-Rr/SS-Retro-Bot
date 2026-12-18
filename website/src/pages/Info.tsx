import { useLocation } from "react-router-dom";
import { Meta } from "../components/Meta";
import { RELEASE_NOTES } from "../release-notes";
import { BOT_HANDLE, REPO, TELEGRAM_BOT } from "../config";
import { External } from "../App";

export default function Info() {
  const { pathname } = useLocation();

  if (pathname === "/changelog") {
    return (
      <div className="container" style={{ paddingTop: "48px" }}>
        <Meta
          title="Changelog — SS Retro Bot"
          description="Release history and feature changelog for SS Retro Bot and its Rust web portal."
        />
        <span className="eyebrow">Release History</span>
        <h1 style={{ fontSize: "clamp(32px, 5vw, 48px)", marginBottom: "28px" }}>
          Changelog
        </h1>
        <div style={{ display: "grid", gap: "20px" }}>
          {RELEASE_NOTES.map((rel) => (
            <article key={rel.version} className="panel">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "10px",
                  marginBottom: "10px",
                }}
              >
                <h2 style={{ fontSize: "24px" }}>
                  {rel.version} — {rel.title}
                </h2>
                <span className="muted" style={{ fontSize: "13px" }}>
                  {rel.date}
                </span>
              </div>
              <p className="muted" style={{ marginBottom: "14px", fontSize: "14px" }}>
                {rel.summary}
              </p>
              <ul
                className="muted"
                style={{ margin: 0, paddingLeft: "20px", fontSize: "14px", lineHeight: 1.8 }}
              >
                {rel.highlights.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    );
  }

  if (pathname === "/security") {
    return (
      <div className="container" style={{ paddingTop: "48px" }}>
        <Meta
          title="Security & Architecture — SS Retro Bot"
          description="Security boundaries, input sanitization, rate limiting, and Rust web headers."
        />
        <span className="eyebrow">Architecture</span>
        <h1 style={{ fontSize: "clamp(32px, 5vw, 48px)", marginBottom: "20px" }}>
          Security &amp; Boundaries
        </h1>
        <div className="panel" style={{ display: "grid", gap: "16px" }}>
          <p className="muted">
            SS Retro Bot enforces query sanitization, filename sanitization,
            per-user rate limiting (15 searches/minute), secret-redacted logging,
            and Mutagen audio validation before sending files to Telegram.
          </p>
          <p className="muted">
            The Rust Axum web portal serves static assets embedded at compile
            time via <code>rust-embed</code> with strict{" "}
            <code>X-Content-Type-Options: nosniff</code>,{" "}
            <code>X-Frame-Options: DENY</code>, and{" "}
            <code>Referrer-Policy: strict-origin-when-cross-origin</code>{" "}
            headers.
          </p>
        </div>
      </div>
    );
  }

  if (pathname === "/privacy") {
    return (
      <div className="container" style={{ paddingTop: "48px" }}>
        <Meta
          title="Privacy — SS Retro Bot"
          description="How SS Retro Bot and this open website handle user data."
        />
        <span className="eyebrow">Privacy</span>
        <h1 style={{ fontSize: "clamp(32px, 5vw, 48px)", marginBottom: "20px" }}>
          Privacy Practice
        </h1>
        <div className="panel" style={{ display: "grid", gap: "14px" }}>
          <p className="muted">
            This public website does not require user accounts, tracking cookies,
            or remote advertising scripts. Theme preference is stored optionally
            in browser <code>localStorage</code>.
          </p>
          <p className="muted">
            When self-hosting the Telegram bot, user favorites, playlists,
            settings, and download statistics are stored locally in your own{" "}
            <code>data/bot.db</code> SQLite database.
          </p>
        </div>
      </div>
    );
  }

  if (pathname === "/terms") {
    return (
      <div className="container" style={{ paddingTop: "48px" }}>
        <Meta
          title="Terms of Use — SS Retro Bot"
          description="Responsible use guidelines for SS Retro Bot."
        />
        <span className="eyebrow">Terms</span>
        <h1 style={{ fontSize: "clamp(32px, 5vw, 48px)", marginBottom: "20px" }}>
          Responsible Use
        </h1>
        <div className="panel">
          <p className="muted">
            SS Retro Bot is designed for personal music discovery, Creative
            Commons / Public Domain audio access, and authorized media
            processing. Users are responsible for complying with applicable
            copyright laws and provider terms in their jurisdiction.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: "48px" }}>
      <Meta
        title="Contact — SS Retro Bot"
        description="Reach the SS Retro Bot developer and open source repository."
      />
      <span className="eyebrow">Contact</span>
      <h1 style={{ fontSize: "clamp(32px, 5vw, 48px)", marginBottom: "20px" }}>
        Get in Touch
      </h1>
      <div className="panel" style={{ display: "grid", gap: "14px" }}>
        <p className="muted">
          Telegram Bot:{" "}
          <External href={TELEGRAM_BOT} className="underline">
            {BOT_HANDLE}
          </External>
        </p>
        <p className="muted">
          GitHub Repository:{" "}
          <External href={REPO} className="underline">
            {REPO}
          </External>
        </p>
      </div>
    </div>
  );
}
