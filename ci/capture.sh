#!/usr/bin/env bash
# Run under xvfb-run and dbus-run-session with a job timeout.
set -euo pipefail
simulator > "$RUNNER_TEMP/simulator.log" 2>&1 &
pid=$!
cleanup() {
  kill "$pid" 2>/dev/null || true
  wait "$pid" 2>/dev/null || true
  tail -50 "$RUNNER_TEMP/simulator.log"
}
trap cleanup EXIT
for attempt in {1..60}; do
  kill -0 "$pid"
  if (: >/dev/tcp/127.0.0.1/1234) 2>/dev/null; then break; fi
  if (( attempt == 60 )); then echo "Simulator did not start" >&2; exit 1; fi
  sleep 0.5
done
for scene in Default Examples; do
  log="$RUNNER_TEMP/$scene.log"
  count=34
  if [[ "$scene" == Examples ]]; then count=148; fi
  timeout --kill-after=3s 100s monkeydo "bin/$scene.prg" fenix7xpro > "$log" 2>&1 &
  launcher=$!
  for (( i=0; i<count; i++ )); do
    sleep 0.55
    printf -v photo 'shots/%s-%03d.png' "$scene" "$i"
    scrot -a 98,174,280,280 "$photo"
    if (( i == 20 )); then scrot "shots/$scene-full.png"; fi
    if ! kill -0 "$launcher" 2>/dev/null; then break; fi
  done
  kill "$launcher" 2>/dev/null || true
  wait "$launcher" || true
  cat "$log"
  if grep -Eq 'Error: |Encountered an app crash' "$log"; then exit 1; fi
  if [[ "$scene" == Examples ]]; then grep -q 'Example update 63' "$log"; fi
done
