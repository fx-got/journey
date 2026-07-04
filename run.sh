#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(dirname "$(realpath "$0")")"
MAP_PATH="$ROOT_DIR/map.ascii"
BOOKINGS_PATH="$ROOT_DIR/bookings.json"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --map)
      if [[ $# -lt 2 || "$2" == --* ]]; then
        printf 'Missing value for --map\n' >&2
        exit 1
      fi

      MAP_PATH="$(realpath -m "$ROOT_DIR/$2")"
      shift 2
      ;;
    --bookings)
      if [[ $# -lt 2 || "$2" == --* ]]; then
        printf 'Missing value for --bookings\n' >&2
        exit 1
      fi

      BOOKINGS_PATH="$(realpath -m "$ROOT_DIR/$2")"
      shift 2
      ;;
    *)
      printf 'Unknown argument: %s\n' "$1" >&2
      printf 'Usage: ./run.sh [--map <path>] [--bookings <path>]\n' >&2
      exit 1
      ;;
  esac
done

cat > "$ROOT_DIR/.journey-data-paths.json" <<EOF
{"mapPath":"$MAP_PATH","bookingsPath":"$BOOKINGS_PATH"}
EOF

trap 'rm -f "$ROOT_DIR/.journey-data-paths.json"' EXIT INT TERM

exec bun run dev
