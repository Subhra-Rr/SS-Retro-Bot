export const REPO = "https://github.com/Subhra-Rr/SS-Retro-Bot";
export const TELEGRAM_BOT = "https://t.me/ss_retro_bot";
export const BOT_HANDLE = "@ss_retro_bot";
export const VERSION = "v2.0.0";

export const cloneCommand = `git clone ${REPO}.git
cd SS-Retro-Bot`;

export const installWindows = `git clone ${REPO}.git
cd SS-Retro-Bot
python -m venv .venv
.\\.venv\\Scripts\\pip.exe install -r requirements.txt
.\\.venv\\Scripts\\python.exe bot.py`;

export const installLinux = `git clone ${REPO}.git
cd SS-Retro-Bot
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python bot.py`;

export const rustWebRun = `cd website
npm install
npm run build
cd ..
cargo run -p ss-retro-web --release`;

export const docLinks = [
  ["installation", "Installation & setup"],
  ["commands", "Telegram commands"],
  ["audio-fx", "Audio FX Studio"],
  ["quality-formats", "Quality, FLAC & ID3"],
  ["rust-web", "Rust Axum web server"],
  ["configuration", "Environment & cookies"],
  ["admin", "Admin & moderation"],
  ["troubleshooting", "Troubleshooting"],
] as const;

export const routePaths = [
  "/",
  "/download",
  "/download/linux",
  "/download/windows",
  "/download/macos",
  "/docs",
  ...docLinks.map(([slug]) => "/docs/" + slug),
  "/changelog",
  "/security",
  "/privacy",
  "/terms",
  "/contact",
];
