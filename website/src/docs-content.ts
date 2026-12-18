export interface DocSection {
  id: string;
  heading: string;
  paragraphs: string[];
  code?: string;
  bullets?: string[];
}

export interface DocGuide {
  slug: string;
  title: string;
  summary: string;
  badge: string;
  sections: DocSection[];
}

export const DOC_GUIDES: DocGuide[] = [
  {
    slug: "installation",
    title: "Installation & Setup",
    summary:
      "Run SS Retro Bot locally on Windows, Linux, or macOS with Python 3.11+, FFmpeg, and yt-dlp, plus the Rust Axum open web portal.",
    badge: "Setup",
    sections: [
      {
        id: "prerequisites",
        heading: "Prerequisites",
        paragraphs: [
          "SS Retro Bot runs directly on your machine or self-hosted server using Python 3.11+ and FFmpeg. Normal Telegram users simply open @ss_retro_bot in Telegram without installing anything.",
        ],
        bullets: [
          "Python 3.11 or newer",
          "FFmpeg & FFprobe available on system PATH",
          "Telegram Bot Token from @BotFather",
          "Optional: Rust toolchain (1.80+) and Node.js 22+ to build and serve the open web portal via Axum",
        ],
      },
      {
        id: "windows-setup",
        heading: "Windows Setup (PowerShell)",
        paragraphs: [
          "Clone the repository from GitHub, create an isolated virtual environment, install dependencies, and run the startup check before launching polling.",
        ],
        code: `git clone https://github.com/Subhra-Rr/SS-Retro-Bot.git
cd SS-Retro-Bot
python -m venv .venv
.\\.venv\\Scripts\\pip.exe install -r requirements.txt
.\\.venv\\Scripts\\python.exe bot.py --check
.\\.venv\\Scripts\\python.exe bot.py`,
      },
      {
        id: "linux-setup",
        heading: "Linux & macOS Setup",
        paragraphs: [
          "Install FFmpeg via your system package manager (apt, pacman, dnf, or Homebrew), configure .env, and start the bot.",
        ],
        code: `git clone https://github.com/Subhra-Rr/SS-Retro-Bot.git
cd SS-Retro-Bot
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python bot.py --check
.venv/bin/python bot.py`,
      },
    ],
  },
  {
    slug: "commands",
    title: "Telegram Commands",
    summary:
      "Complete reference for search, discography browsing, personal playlists, download statistics, and inline mode.",
    badge: "Bot UX",
    sections: [
      {
        id: "discovery",
        heading: "Discovery & Search",
        paragraphs: [
          "Type any song title, artist name, or YouTube URL directly into the chat without a slash command, or use dedicated commands for targeted discovery.",
          "Built-in spell correction automatically fixes common artist and song typos (such as 'Arijt Singh' -> 'Arijit Singh') before querying providers.",
        ],
        bullets: [
          "/search <query> — Concurrent search across YouTube Music, iTunes, Jamendo, Internet Archive, Spotify, and MusicBrainz",
          "/song <title> — Dedicated track lookup",
          "/artist <name> — Full Artist Discography Browser with albums, release years, and direct download buttons",
          "/album <name> — Search full albums and compilations",
          "/top & /charts — Curated Bollywood, Odia, Punjabi, Global Billboard, 90s Retro, and Rock charts",
          "@ss_retro_bot <query> — Inline mode in any Telegram chat",
        ],
      },
      {
        id: "library-stats",
        heading: "Playlists, Favorites & Statistics",
        paragraphs: [
          "Every user gets persistent SQLite-backed library management and personal download analytics.",
        ],
        code: `/playlist create Roadtrip
/playlist list
/playlist view Roadtrip
/playlist delete Roadtrip
/stats
/favorites
/recent
/history`,
      },
    ],
  },
  {
    slug: "audio-fx",
    title: "Audio FX Studio",
    summary:
      "Real-time FFmpeg acoustic presets rendered on demand at 320 kbps with Telegram file_id caching.",
    badge: "Studio",
    sections: [
      {
        id: "presets",
        heading: "Acoustic Modification Presets",
        paragraphs: [
          "Tap Audio FX Studio on any track card to render studio-grade acoustic effects using FFmpeg filter graphs, complete with cached instant redelivery.",
        ],
        bullets: [
          "Slowed + Reverb — Relaxed tempo with atmospheric hall reverb",
          "Bass Boost (+8dB) — Punchy sub-bass boost tuned for car audio and headphones",
          "8D Surround Audio — 360-degree binaural panning rotating between ears",
          "Nightcore — Energetic +125% tempo and pitch shift",
        ],
      },
    ],
  },
  {
    slug: "quality-formats",
    title: "Quality, FLAC & ID3",
    summary:
      "Bitrate selector (64–320 kbps MP3), lossless FLAC/WAV export, Mutagen ID3v2 cover art embedding, and BPM/Key detection.",
    badge: "Audio",
    sections: [
      {
        id: "quality-selector",
        heading: "Audio Quality & Lossless Formats",
        paragraphs: [
          "Choose your bitrate per track via Quality Selector or set a permanent default in /settings. Smart Duplicate Detection serves already-cached tracks from Telegram servers in under 1 second.",
        ],
        bullets: [
          "320 kbps MP3 — Studio high-fidelity MP3",
          "192 kbps MP3 — Balanced standard quality",
          "128 kbps / 64 kbps MP3 — Compact & data-saver modes",
          "Lossless FLAC & WAV — Uncompressed / lossless audiophile export",
          "Batch / Queue Download — Multi-select tracks with checkboxes and download sequentially",
        ],
      },
      {
        id: "id3-tagging",
        heading: "Album Art, ID3 Tags & BPM Detection",
        paragraphs: [
          "Every MP3 download automatically embeds Title (TIT2), Artist (TPE1), Album (TALB), and high-resolution front cover artwork (APIC) using Mutagen, alongside tempo (BPM) and musical key detection.",
          "Customize output filenames in /settings between Artist - Title, Title - Artist, Title (Year), and SS Retro - Title.",
        ],
      },
    ],
  },
  {
    slug: "rust-web",
    title: "Rust Axum Web Server",
    summary:
      "Compile and host this entire website as a single high-performance Rust + Axum + Tokio binary with embedded static assets.",
    badge: "Rust",
    sections: [
      {
        id: "architecture",
        heading: "Axum + Tokio + rust-embed",
        paragraphs: [
          "Mirroring ProTube's Rust + React architecture, SS Retro Bot includes crates/ss-retro-web built on Axum 0.8, Tokio 1.43, and rust-embed 8.5.",
          "All built React assets from website/dist are compiled directly into the Rust binary, serving SPA routes, strict security headers, and JSON health/metadata endpoints (/api/health, /api/bot-info, /api/features) with zero external runtime dependencies.",
        ],
        code: `# 1. Build the React + Vite frontend
cd website
npm install
npm run build

# 2. Run the Rust Axum web server (from repo root)
cd ..
cargo run -p ss-retro-web --release -- --port 8080`,
      },
      {
        id: "deploy-open",
        heading: "Deploying Openly on the Internet",
        paragraphs: [
          "You can deploy website/ directly to Vercel (Root Directory: website), Netlify, or Cloudflare Pages, OR deploy the Rust Axum server via the included Dockerfile on Render, Fly.io, or Railway.",
        ],
      },
    ],
  },
  {
    slug: "configuration",
    title: "Environment & Cookies",
    summary:
      "Configure .env secrets, provider API keys, download limits, and browser cookie authentication for YouTube.",
    badge: "Config",
    sections: [
      {
        id: "env-vars",
        heading: "Environment Variables (.env)",
        paragraphs: [
          "Copy .env.example to .env and fill in your Telegram Bot Token and optional music provider keys. Sensitive tokens are automatically redacted from logs.",
        ],
        code: `TELEGRAM_BOT_TOKEN=your_token_from_botfather
ADMIN_USER_IDS=7135745901
MAX_FILE_SIZE_MB=49
DEFAULT_RESULTS_PER_PAGE=5
SEARCH_TIMEOUT_SECONDS=7.0
DOWNLOAD_TIMEOUT_SECONDS=120.0
JAMENDO_CLIENT_ID=optional_id
SPOTIFY_CLIENT_ID=optional_id
SPOTIFY_CLIENT_SECRET=optional_secret`,
      },
      {
        id: "cookies",
        heading: "YouTube Browser Cookie Bypass",
        paragraphs: [
          "AudioDownloader automatically detects and caches browser cookies (Firefox, Chrome, Edge, Brave) via yt-dlp cookiesfrombrowser and rotates between TV, Android, iOS, and Piped/Invidious fallback streams.",
        ],
      },
    ],
  },
  {
    slug: "admin",
    title: "Admin & Moderation",
    summary:
      "Manage registered users, send immediate or scheduled broadcasts, and enforce search blacklists.",
    badge: "Admin",
    sections: [
      {
        id: "admin-commands",
        heading: "Administrative Controls",
        paragraphs: [
          "Users listed in ADMIN_USER_IDS gain access to /admin, user rosters, announcements, and search term moderation.",
        ],
        bullets: [
          "/admin — Platform metrics, provider statuses, and environment summary",
          "/users — View recent registered users with IDs and timestamps",
          "/broadcast <message> — Immediate announcement to all users",
          "/schedule_broadcast <minutes> <message> — Delayed scheduled broadcast",
          "/block <term>, /unblock <term>, /blocklist — Restrict blocked search terms",
        ],
      },
    ],
  },
  {
    slug: "troubleshooting",
    title: "Troubleshooting",
    summary:
      "Resolve YouTube bot challenges, FFmpeg detection issues, stale temp caches, and Telegram upload limits.",
    badge: "Help",
    sections: [
      {
        id: "common-fixes",
        heading: "Common Diagnostics & Fixes",
        paragraphs: [
          "Run python bot.py --check to verify database initialization, storage directories, and all 6 music providers before starting polling.",
        ],
        bullets: [
          "YouTube 'Sign in to confirm you're not a bot': Open YouTube in Firefox (or Chrome/Edge) and sign in once so yt-dlp can read valid session cookies.",
          "File exceeds 50MB limit: Dynamic bitrate scaling automatically reduces MP3 bitrate for longer tracks; compilations over 2 hours are blocked cleanly.",
          "Disk buildup: Background stale cache cleaner automatically purges files in data/temp_downloads/ older than 1 hour every 30 minutes.",
          "Slow downloads: 8 concurrent fragment downloads, 10MB HTTP chunks, and auto-retry with alternative search terms keep delivery fast.",
        ],
      },
    ],
  },
];
