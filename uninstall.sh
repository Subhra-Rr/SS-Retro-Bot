#!/usr/bin/env bash
set -euo pipefail

BIN_LINK="$HOME/.local/bin/ss-retro"
if [ -L "$BIN_LINK" ] || [ -f "$BIN_LINK" ]; then
  rm -f "$BIN_LINK"
  echo "Removed $BIN_LINK"
fi
echo "SS Retro Bot CLI uninstalled. Downloaded music and database were preserved."
