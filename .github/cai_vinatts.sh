#!/usr/bin/env bash
# Cài đặt vina-tts (Rust, siêu nhanh ~13x so với VieNeu Python) trên GitHub Actions ubuntu-latest.
set -euo pipefail
export PATH="$HOME/.local/bin:$PATH"
if [ -x "$HOME/.local/bin/vina-tts" ] && [ -f "$HOME/.vina-tts/speech.vina" ]; then
  echo "vina-tts đã có sẵn trong cache ($("$HOME/.local/bin/vina-tts" --version 2>/dev/null || true))"
  exit 0
fi
mkdir -p "$HOME/.local/bin" "$HOME/.vina-tts"
curl -fsSL https://raw.githubusercontent.com/musknguyen-dev/vina-tts/main/install.sh | sh -s -- --no-start
"$HOME/.local/bin/vina-tts" pull || true
"$HOME/.local/bin/vina-tts" --version
