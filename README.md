# Journey Resort Cabana Map

Interactive resort map for viewing live cabana availability and booking poolside cabanas through a REST API.

## Features

- Interactive resort map rendered from an ASCII layout file and image tiles
- REST API for map data and cabana booking
- In-memory cabana booking state with immediate map refresh after booking
- Guest validation against the provided bookings file
- Human-readable validation and data-file error messages
- Automated tests for backend logic, API routes, and frontend booking flows

## Requirements

- Bun

## Run The App

Use the single entrypoint from the repository root:

```bash
./run.sh
```

Custom data files are supported:

```bash
./run.sh --map ./map.ascii --bookings ./bookings.json
```

Absolute paths are also supported:

```bash
./run.sh --map /absolute/path/to/map.ascii --bookings /absolute/path/to/bookings.json
```

`run.sh` installs dependencies, creates an optimized production build, and starts the production server on port `3000`. Relative data-file paths are resolved from the repository root, so the command behaves the same from any working directory. Absolute paths and paths containing spaces are supported.

For development with hot reload, install dependencies and run Next.js directly:

```bash
bun install
bun run dev
```

## API

- `GET /api/map`
Returns the tile grid and all cabana availability data.

- `POST /api/cabanas/:id/book`
Books an available cabana for a valid guest.

Request body:

```json
{
  "room": "101",
  "guestName": "Alice Smith"
}
```

## Test

Run all automated tests:

```bash
bun run test
```

Run the test watcher:

```bash
bun run test:watch
```

Run lint:

```bash
bun run lint
```

Run a production build check:

```bash
bun run build
```

## Screenshot

Add the final map screenshot at the repository root as:

```text
screenshot.png
```

## Design Decisions

This solution keeps the app as a single Next.js project with App Router API routes so the frontend and backend can be launched with one command and share the same type definitions. The backend owns all file parsing, validation, and booking state, while the client only consumes the REST API and renders the map.

## Trade-Offs

- Booking state is stored in memory, which keeps the implementation simple and matches the task, but it resets when the process restarts.
- The map is read from an ASCII file and translated into image-based tiles in the frontend, which keeps the API data-oriented and presentation-agnostic.
- The app favors a compact architecture over introducing a separate database, service layer, or dedicated state machine.

## Project Structure

- `src/app/page.tsx`
Main client page and booking flow state.

- `src/app/api`
REST API routes.

- `src/lib`
Server-side data loading, validation, and booking logic.

- `src/app/components`
Map and modal UI components.

- `map.ascii`
Default resort layout.

- `bookings.json`
Default guest data.

- `AI.md`
AI-assisted workflow notes.

## Notes

- Booking is allowed only when room number and guest name match a guest in `bookings.json`.
- After a successful booking, the cabana is marked as booked immediately and the UI returns to the map.
- If a map or bookings file is malformed, the API returns a readable error message instead of failing silently.
