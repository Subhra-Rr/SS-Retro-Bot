export interface ReleaseEntry {
  version: string;
  date: string;
  title: string;
  summary: string;
  highlights: string[];
}

export const RELEASE_NOTES: ReleaseEntry[] = [
  {
    version: "v2.0.0",
    date: "2026-12-18",
    title: "Open Rust Web Portal, 20 Premium Features & Live Progress Meter",
    summary:
      "Major platform upgrade introducing the standalone React 19 + Rust Axum web portal alongside 20 music intelligence, quality, and reliability upgrades.",
    highlights: [
      "Standalone React 19 + TypeScript + Tailwind v4 website & Rust Axum + Tokio + rust-embed server crate (crates/ss-retro-web)",
      "Genuine real-time download progress meter (%) with speed, ETA, and 3.5s FloodWait-safe throttling",
      "8x concurrent fragment downloads, 10MB chunk sizing, download resume (continuedl), and auto-retry fallback",
      "Audio Quality Selector (64/128/192/320 kbps MP3) plus Lossless FLAC & WAV export",
      "Mutagen APIC album cover art embedding, BPM & musical key detection, and custom filename formats",
      "Batch / Queue multi-track download, Artist Discography Browser (/artist), Similar Songs recommendations",
      "Personal Playlist Builder (/playlist), Download Statistics (/stats), Search Spell Correction, and Admin Blocklist & Scheduled Broadcasts",
    ],
  },
  {
    version: "v1.1.0",
    date: "2026-11-02",
    title: "Audio FX Studio & Multi-Client YouTube Bypass",
    summary:
      "Introduced studio acoustic enhancements and resilient browser-cookie YouTube extraction for local Windows hosting.",
    highlights: [
      "Audio FX Studio: Slowed + Reverb, Bass Boost (+8dB), 8D Surround, and Nightcore presets",
      "Browser cookie auto-detection (Firefox, Chrome, Edge, Brave) with TV/Android/iOS client rotation",
      "Piped and Invidious proxy stream fallbacks for resilient audio retrieval",
      "Clean, streamlined UI with lyrics engine permanently removed per user specification",
    ],
  },
  {
    version: "v1.0.0",
    date: "2026-10-31",
    title: "Initial SS Retro Bot Release",
    summary:
      "Multi-provider Telegram music discovery and authorized 320 kbps MP3 delivery backed by SQLite and Telegram file_id caching.",
    highlights: [
      "6 active providers: YouTube Music, Apple iTunes, Jamendo, Internet Archive, Spotify, MusicBrainz",
      "Instant Telegram file_id cache for zero-latency repeat deliveries",
      "Mutagen stream validation, inline mode (@ss_retro_bot), /favorites, /recent, /charts, and /admin",
    ],
  },
];
