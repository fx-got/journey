#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(dirname "$(realpath "$0")")"
MAP_PATH="$ROOT_DIR/map.ascii"
BOOKINGS_PATH="$ROOT_DIR/bookings.json"

resolve_input_path() {
  local input_path="$1"

  if [[ "$input_path" = /* ]]; then
    realpath -m "$input_path"
    return
  fi

  realpath -m "$ROOT_DIR/$input_path"
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --map)
      if [[ $# -lt 2 || "$2" == --* ]]; then
        printf 'Missing value for --map\n' >&2
        exit 1
      fi

      MAP_PATH="$(resolve_input_path "$2")"
      shift 2
      ;;
    --bookings)
      if [[ $# -lt 2 || "$2" == --* ]]; then
        printf 'Missing value for --bookings\n' >&2
        exit 1
      fi

      BOOKINGS_PATH="$(resolve_input_path "$2")"
      shift 2
      ;;
    *)
      printf 'Unknown argument: %s\n' "$1" >&2
      printf 'Usage: ./run.sh [--map <path>] [--bookings <path>]\n' >&2
      exit 1
      ;;
  esac
done

export JOURNEY_MAP_PATH="$MAP_PATH"
export JOURNEY_BOOKINGS_PATH="$BOOKINGS_PATH"

exec bun run dev
