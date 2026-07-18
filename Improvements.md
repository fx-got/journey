# Improvements

## Privacy and API boundaries

- Removed guest names and room numbers from the `Cabana` model.
- Added a separate server-only `CabanaReservation` model for private booking data.
- Restricted `GET /api/map` to `id`, coordinates, and availability for each cabana.
- Restricted successful booking responses to the cabana ID and availability.
- Removed the unused `GET /api/cabanas/:id` endpoint, eliminating another unnecessary public data surface.
- Added explicit regression tests proving that `guestName`, `room`, and `bookedRoom` are absent from API responses.

## Booking reliability and validation

- Added runtime checks for malformed JSON, missing fields, non-string values, empty values, and excessive input lengths.
- Kept room matching whitespace-safe and guest-name matching whitespace- and case-insensitive.
- Made lazy in-memory initialization single-flight so concurrent first requests share one state snapshot.
- Added coverage for valid bookings, invalid names and rooms, unknown cabanas, repeat bookings, and concurrent attempts on one cabana.

## Data-file handling

- Added validation and readable errors for malformed bookings data, malformed maps, unsupported symbols, empty files, missing files, and non-rectangular maps.
- Kept custom relative and absolute map/bookings paths supported, including paths containing spaces.

## Simpler design

- Separated public cabana availability from private reservations without adding service, repository, or mapper layers.
- Removed duplicated public cabana types, unused response routes, redundant state, and one-value abstractions.
- Store only the selected cabana ID in React state and derive the selected object from current map data.
- Cache one initialization promise instead of maintaining duplicate memory and promise state.

## Production startup

- Changed `./run.sh` to install locked dependencies, create an optimized build, and run `next start`.
- Added clear failures for missing Bun, bad arguments, missing/unreadable data files, failed installation, and failed builds.
- Documented `bun run dev` as the separate development workflow.
- Added shell-level tests for command ordering, failures, and path handling.

## Verification

- Automated unit, API, UI, concurrency, privacy, and launcher tests.
- ESLint and shell syntax checks.
- Successful production build and a real `./run.sh` smoke test against `GET /api/map`.
