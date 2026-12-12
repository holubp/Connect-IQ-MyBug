#!/usr/bin/env bash
# Use only the static WW fēnix font files from the public tester's font layer.
# Do not run that image or copy its binaries into the simulator.
set -euo pipefail
name=matco/connectiq-tester
digest=5195f0a02282771d093f961de191ec27e89128e439c5afa423f2702fa6e34325
archive="$RUNNER_TEMP/guide-fonts.tar.gz"
token="$(curl -fsS --retry 3 "https://ghcr.io/token?scope=repository:$name:pull&service=ghcr.io" | jq -er .token)"
curl -fsSL --proto '=https' --proto-redir '=https' --retry 3 --max-time 180 \
  -H "Authorization: Bearer $token" -o "$archive" "https://ghcr.io/v2/$name/blobs/sha256:$digest"
echo "$digest  $archive" | sha256sum --check
root="$HOME/.Garmin/ConnectIQ"
mkdir -p "$root/Fonts"
tar -xzf "$archive" --no-same-owner --strip-components=3 -C "$root" --wildcards 'root/.Garmin/ConnectIQ/Fonts/FNT_FENIX6X_*.cft'
jq -r '.fonts[] | select(.fontSet=="ww") | .fonts[].filename | select(startswith("FNT_FENIX6X_"))' \
  "$root/Devices/fenix7xpro/simulator.json" | while read -r font; do
    test -s "$root/Fonts/$font.cft"
  done
