import { fileURLToPath } from "node:url";

type DataPaths = {
    mapPath: string;
    bookingsPath: string;
};

const DEFAULT_MAP_PATH = fileURLToPath(new URL("../../map.ascii", import.meta.url));
const DEFAULT_BOOKINGS_PATH = fileURLToPath(
    new URL("../../bookings.json", import.meta.url),
);

function readEnvPath(name: "JOURNEY_MAP_PATH" | "JOURNEY_BOOKINGS_PATH") {
    const value = process.env[name]?.trim();
    return value ? value : undefined;
}

export function getDataPaths(): DataPaths {
    return {
        mapPath: readEnvPath("JOURNEY_MAP_PATH") ?? DEFAULT_MAP_PATH,
        bookingsPath: readEnvPath("JOURNEY_BOOKINGS_PATH") ?? DEFAULT_BOOKINGS_PATH,
    };
}
