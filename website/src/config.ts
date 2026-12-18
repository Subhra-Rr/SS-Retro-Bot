export const REPO = "https://github.com/Subhra-Rr/SS-Retro-Bot";
export const RAW =
  "https://raw.githubusercontent.com/Subhra-Rr/SS-Retro-Bot/master";
export const TELEGRAM_BOT = "https://t.me/ss_retro_bot";
export const BOT_HANDLE = "@ss_retro_bot";
export const VERSION = "v2.0.0";

// One-line zero-git installers (paste directly into terminal — no git clone needed)
export const installWindows = `powershell -NoProfile -ExecutionPolicy Bypass -Command "irm ${RAW}/install.ps1 | iex"`;

export const installLinux = `curl -fsSL ${RAW}/install.sh | bash`;

export const installMacos = `curl -fsSL ${RAW}/install.sh | bash`;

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
