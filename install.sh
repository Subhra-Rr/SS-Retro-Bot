#!/usr/bin/env bash
set -euo pipefail

MINT="\033[38;2;181;234;220m"
LILAC="\033[38;2;217;198;255m"
PEACH="\033[38;2;255;210;184m"
MUTED="\033[38;2;140;138;153m"
WHITE="\033[38;2;239;237;241m"
RESET="\033[0m"

show_step() {
  local step="$1" total="$2" label="$3"
  local pct=$((step * 100 / total))
  local filled=$((step * 20 / total))
  local empty=$((20 - filled))
  local bar
  bar="$(printf '#%.0s' $(seq 1 $filled))$(printf -- '-%.0s' $(seq 1 $empty))"
  printf "  ${MINT}[%s] %3d%%${RESET} ${WHITE}[%d/%d] %s${RESET}\n" "$bar" "$pct" "$step" "$total" "$label"
}

echo ""
printf "${MINT}  ███████╗███████╗    ██████╗ ███████╗████████╗██████╗  ██████╗ ${RESET}\n"
printf "${LILAC}  ██╔════╝██╔════╝    ██╔══██╗██╔════╝╚══██╔══╝██╔══██╗██╔═══██╗${RESET}\n"
printf "${PEACH}  ███████╗███████╗    ██████╔╝█████╗     ██║   ██████╔╝██║   ██║${RESET}\n"
printf "${MUTED}  Zero-Git Animated Installer for Linux & macOS${RESET}\n\n"

INSTALL_BASE="${HOME}/.local/share/ss-retro-bot"
BIN_DIR="${HOME}/.local/bin"

SCRIPT_DIR=""
if [ -n "${BASH_SOURCE[0]:-}" ] && [ -f "${BASH_SOURCE[0]}" ]; then
  SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
fi

if [ -n "$SCRIPT_DIR" ] && [ -f "$SCRIPT_DIR/cli.py" ]; then
  APP_DIR="$SCRIPT_DIR"
  show_step 1 4 "Using local SS Retro Bot directory ($APP_DIR)"
  show_step 2 4 "Verified studio source files"
else
  APP_DIR="$INSTALL_BASE"
  TMP_TAR="/tmp/ss-retro-bot-$$.tar.gz"
  TMP_DIR="/tmp/ss-retro-extract-$$"
  show_step 1 4 "Downloading SS Retro Studio from GitHub..."
  curl -fsSL "https://github.com/Subhra-Rr/SS-Retro-Bot/archive/refs/heads/master.tar.gz" -o "$TMP_TAR"

  show_step 2 4 "Extracting files to $APP_DIR..."
  rm -rf "$TMP_DIR" && mkdir -p "$TMP_DIR"
  tar -xzf "$TMP_TAR" -C "$TMP_DIR"
  EXTRACTED_ROOT="$(find "$TMP_DIR" -mindepth 1 -maxdepth 1 -type d | head -n 1)"
  mkdir -p "$(dirname "$APP_DIR")"
  rm -rf "$APP_DIR"
  mv "$EXTRACTED_ROOT" "$APP_DIR"
  rm -rf "$TMP_TAR" "$TMP_DIR"
fi

if ! command -v python3 >/dev/null 2>&1; then
  printf "${PEACH}  Python 3.11+ is required. Please install python3 and re-run.${RESET}\n"
  exit 1
fi

show_step 3 4 "Installing Python environment & audio dependencies..."
VENV_DIR="$APP_DIR/.venv"
if [ ! -x "$VENV_DIR/bin/python" ]; then
  python3 -m venv "$VENV_DIR"
fi
"$VENV_DIR/bin/pip" install --quiet --upgrade pip
"$VENV_DIR/bin/pip" install --quiet -r "$APP_DIR/requirements.txt"

show_step 4 4 "Registering global 'ss-retro' command..."
mkdir -p "$BIN_DIR"
cat > "$BIN_DIR/ss-retro" <<EOF
#!/usr/bin/env bash
exec "$VENV_DIR/bin/python" "$APP_DIR/cli.py" "\$@"
EOF
chmod +x "$BIN_DIR/ss-retro"

# Ensure ~/.local/bin is in PATH in shell rc if missing
case ":$PATH:" in
  *":$BIN_DIR:"*) ;;
  *)
    for rc in "$HOME/.bashrc" "$HOME/.zshrc"; do
      if [ -f "$rc" ] && ! grep -q "$BIN_DIR" "$rc"; then
        echo "export PATH=\"\$HOME/.local/bin:\$PATH\"" >> "$rc"
      fi
    done
    ;;
esac

echo ""
printf "${MINT}  ✓ Installation complete!${RESET}\n"
printf "${MUTED}  • Installed to: ${WHITE}%s${RESET}\n" "$APP_DIR"
printf "${MUTED}  • Downloads saved in: ${WHITE}%s/Downloads/SSRetroBot${RESET}\n" "$HOME"
printf "${WHITE}  Open a new terminal (or run 'export PATH=\"\$HOME/.local/bin:\$PATH\"') and type: ${MINT}ss-retro${RESET}\n\n"
