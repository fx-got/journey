#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd -- "${BASH_SOURCE[0]%/*}" && pwd -P)"
MAP_PATH="$ROOT_DIR/map.ascii"
BOOKINGS_PATH="$ROOT_DIR/bookings.json"

usage() {
  printf 'Usage: %s [--map <path>] [--bookings <path>]\n' "$0"
}

fail() {
  printf 'Error: %s\n' "$1" >&2
  exit 1
}

resolve_input_path() {
  local input_path="$1"

  if [[ "$input_path" = /* ]]; then
    realpath -m -- "$input_path"
    return
  fi

  realpath -m -- "$ROOT_DIR/$input_path"
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --map)
      if [[ $# -lt 2 || "$2" == --* ]]; then
        fail 'Missing value for --map'
      fi

      MAP_PATH="$(resolve_input_path "$2")"
      shift 2
      ;;
    --bookings)
      if [[ $# -lt 2 || "$2" == --* ]]; then
        fail 'Missing value for --bookings'
      fi

      BOOKINGS_PATH="$(resolve_input_path "$2")"
      shift 2
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      usage >&2
      fail "Unknown argument: $1"
      ;;
  esac
done

command -v bun >/dev/null 2>&1 || fail 'Bun is required but was not found in PATH'
[[ -f "$ROOT_DIR/package.json" ]] || fail "Missing project file: $ROOT_DIR/package.json"
[[ -f "$MAP_PATH" ]] || fail "Map file does not exist: $MAP_PATH"
[[ -r "$MAP_PATH" ]] || fail "Map file is not readable: $MAP_PATH"
[[ -f "$BOOKINGS_PATH" ]] || fail "Bookings file does not exist: $BOOKINGS_PATH"
[[ -r "$BOOKINGS_PATH" ]] || fail "Bookings file is not readable: $BOOKINGS_PATH"

export JOURNEY_MAP_PATH="$MAP_PATH"
export JOURNEY_BOOKINGS_PATH="$BOOKINGS_PATH"

cd -- "$ROOT_DIR"

if ! bun install --frozen-lockfile; then
  fail 'Dependency installation failed'
fi

if ! bun run build; then
  fail 'Production build failed'
fi

exec bun run start
