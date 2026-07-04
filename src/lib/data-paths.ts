import path from "node:path";
import { readFileSync } from "node:fs";

type DataPaths = {
    mapPath: string;
    bookingsPath: string;
};

const CONFIG_FILE = ".journey-data-paths.json";

function readCliOption(flag: "--map" | "--bookings"): string | undefined {
    const optionIndex = process.argv.indexOf(flag);

    if (optionIndex === -1) {
        return undefined;
    }

    const optionValue = process.argv[optionIndex + 1];

    if (!optionValue || optionValue.startsWith("--")) {
        throw new Error(`Missing value for ${flag}`);
    }

    return path.resolve(process.cwd(), optionValue);
}

export function getDataPaths(): DataPaths {
    const mapPathFromCli = readCliOption("--map");
    const bookingsPathFromCli = readCliOption("--bookings");

    if (mapPathFromCli || bookingsPathFromCli) {
        return {
            mapPath: mapPathFromCli ?? path.join(process.cwd(), "map.ascii"),
            bookingsPath:
                bookingsPathFromCli ?? path.join(process.cwd(), "bookings.json"),
        };
    }

    try {
        const configPath = path.join(process.cwd(), CONFIG_FILE);
        const config = JSON.parse(readFileSync(configPath, "utf8")) as DataPaths;

        return {
            mapPath: config.mapPath,
            bookingsPath: config.bookingsPath,
        };
    } catch {
        // Fall back to the default project files when no startup config exists.
    }

    return {
        mapPath: path.join(process.cwd(), "map.ascii"),
        bookingsPath:
            path.join(process.cwd(), "bookings.json"),
    };
}
