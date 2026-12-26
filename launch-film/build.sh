#!/bin/sh
# Makes the whole film again: sh build.sh [voice.wav]
set -e
LIB=${LIB:-/c/Users/bsrra/lemo-opuscar}; HERE=$(cd "$(dirname "$0")" && pwd); WIN=$(cd "$HERE" && (pwd -W 2>/dev/null || pwd)); mkdir -p "$HERE/out"
"$LIB/.venv/Scripts/python" "$HERE/audio/mix.py" ${1:+"$1"}
(cd "$LIB" && node core/render/video.mjs "$WIN" --fps 30 --workers 3 --size 1080x1920 --out "$WIN/out/picture.mp4")
(cd "$LIB" && LEMO_COLOR=bt709 sh core/render/mux.sh "$WIN/out/picture.mp4" "$WIN/audio/mix.wav" "$WIN/out/vesper-launch.mp4" 30 0)
(cd "$HERE" && node srt.mjs)
(cd "$LIB" && node core/render/still.mjs "$WIN" 38.9 --size 1080x1920 --prefix poster_ --out "$WIN/out")
mv "$HERE"/out/poster_38.9.* "$HERE/out/poster.jpg"
(cd "$LIB" && node core/render/still.mjs "$WIN" 2.95 --q sub=1 --size 1080x1920 --prefix cover_ --out "$WIN/out")
mv "$HERE"/out/cover_2.95.* "$HERE/out/cover.jpg"
