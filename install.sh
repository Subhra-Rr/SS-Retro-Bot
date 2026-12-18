#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
VENV_DIR="$REPO_ROOT/.venv"
BIN_DIR="$HOME/.local/bin"

echo "Installing SS Retro Bot CLI for Linux / macOS..."

if [ ! -x "$VENV_DIR/bin/python" ]; then
  python3 -m venv "$VENV_DIR"
fi

"$VENV_DIR/bin/pip" install -r "$REPO_ROOT/requirements.txt"

mkdir -p "$BIN_DIR"
cat > "$BIN_DIR/ss-retro" <<EOF
#!/usr/bin/env bash
exec "$VENV_DIR/bin/python" "$REPO_ROOT/cli.py" "\$@"
EOF
chmod +x "$BIN_DIR/ss-retro"

echo ""
echo "Installed to $BIN_DIR/ss-retro"
echo "Make sure $BIN_DIR is in your PATH, then run: ss-retro"
