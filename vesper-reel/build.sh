#!/bin/sh
# The whole film from one command: sh build.sh          (sh build.sh sound = keep the picture, redo the sound)
set -e; LIB="${LIB:-$HOME/lemo-opuscar}"; W="$(cd "$(dirname "$0")" && (pwd -W 2>/dev/null || pwd))"; PY="$LIB/.venv/Scripts/python"; [ -x "$PY" ] || PY="$LIB/.venv/bin/python"
[ "$1" = sound ] || "$PY" "$W/audio/cut.py"; "$PY" "$W/audio/mix.py"; cd "$LIB"
[ "$1" = sound ] || node core/render/video.mjs "$W" --fps 30 --workers 3 --size 1080x1920 --out "$W/out/picture.mp4"
LEMO_COLOR=bt709 sh core/render/mux.sh "$W/out/picture.mp4" "$W/out/mix-songs.wav" "$W/vesper-reel-1-songs.mp4" 30 0
LEMO_COLOR=bt709 sh core/render/mux.sh "$W/out/picture.mp4" "$W/out/mix-voice.wav" "$W/vesper-reel-2-voice.mp4" 30 0
