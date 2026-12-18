import { useMemo, useState } from "react";
import { Check, Copy, ExternalLink, Link2, Music, Send } from "lucide-react";
import { BOT_HANDLE, TELEGRAM_BOT } from "../config";

function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const match = trimmed.match(
    /(?:youtube\.com\/(?:watch\?.*v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
  );
  if (match?.[1]) return match[1];
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  return null;
}

export function QuickLauncher() {
  const [input, setInput] = useState("");
  const [copied, setCopied] = useState(false);

  const videoId = useMemo(() => extractYouTubeId(input), [input]);
  const trimmed = input.trim();

  const deepLink = videoId
    ? `${TELEGRAM_BOT}?start=dl_yt_${videoId}`
    : TELEGRAM_BOT;

  async function handleSearchLaunch() {
    if (!trimmed) {
      window.open(TELEGRAM_BOT, "_blank", "noopener,noreferrer");
      return;
    }
    if (videoId) {
      window.open(deepLink, "_blank", "noopener,noreferrer");
      return;
    }
    try {
      await navigator.clipboard.writeText(`/search ${trimmed}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      /* Clipboard optional */
    }
    window.open(TELEGRAM_BOT, "_blank", "noopener,noreferrer");
  }

  return (
    <div
      className="panel"
      style={{
        marginTop: "24px",
        borderColor: "color-mix(in srgb, var(--accent) 42%, var(--line))",
        background: "color-mix(in srgb, var(--accent) 6%, var(--surface))",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "10px",
          marginBottom: "12px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Music size={17} style={{ color: "var(--accent)" }} />
          <strong style={{ fontSize: "15px" }}>
            Instant Track &amp; YouTube Link Launcher
          </strong>
        </div>
        <span className="muted" style={{ fontSize: "12px" }}>
          Opens directly in {BOT_HANDLE}
        </span>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleSearchLaunch();
        }}
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "10px",
        }}
      >
        <div
          style={{
            flex: "1 1 280px",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "10px 14px",
            borderRadius: "12px",
            background: "var(--bg)",
            border: "1px solid var(--line)",
          }}
        >
          <Link2 size={16} className="muted" />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste a YouTube URL or type a song name (e.g. Tum Hi Ho)..."
            aria-label="YouTube URL or song query"
            style={{
              width: "100%",
              background: "transparent",
              border: 0,
              outline: "none",
              color: "var(--text)",
              fontSize: "14px",
            }}
          />
        </div>

        <button type="submit" className="btn-primary">
          {videoId ? <ExternalLink size={16} /> : <Send size={16} />}
          <span>
            {videoId
              ? "Download Track in Bot"
              : trimmed
                ? "Copy /search & Open Bot"
                : `Open ${BOT_HANDLE}`}
          </span>
        </button>
      </form>

      <div
        style={{
          marginTop: "10px",
          fontSize: "12.5px",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          flexWrap: "wrap",
        }}
      >
        {videoId ? (
          <span style={{ color: "var(--accent)", fontWeight: 600 }}>
            YouTube ID detected (<code>{videoId}</code>) — clicking launches{" "}
            <code>?start=dl_yt_{videoId}</code> for 320 kbps MP3 / FLAC / Audio FX.
          </span>
        ) : copied ? (
          <span
            style={{
              color: "var(--accent)",
              fontWeight: 600,
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
            }}
          >
            <Check size={14} /> Copied <code>/search {trimmed}</code> — paste in{" "}
            {BOT_HANDLE} on Telegram!
          </span>
        ) : (
          <span className="muted" style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
            <Copy size={13} /> Paste any YouTube / Shorts / Music link for 1-click bot deep-linking, or type a song to search.
          </span>
        )}
      </div>
    </div>
  );
}
