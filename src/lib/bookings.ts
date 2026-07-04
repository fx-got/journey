import { readFile } from "node:fs/promises";
import { DataFileError } from "./data-errors";
import { getDataPaths } from "./data-paths";
import type { Guest } from "./types";

function validateBookings(data: unknown): Guest[] {
    // Validate reviewer-provided fixtures before they reach in-memory booking logic.
    if (!Array.isArray(data)) {
        throw new DataFileError("Bookings file must contain a JSON array");
    }

    return data.map((item, index) => {
        if (
            typeof item !== "object" ||
            item === null ||
            typeof item.room !== "string" ||
            typeof item.guestName !== "string"
        ) {
            throw new DataFileError(
                `Booking entry #${index + 1} must include string room and guestName fields`,
            );
        }

        const room = item.room.trim();
        const guestName = item.guestName.trim();

        if (!room || !guestName) {
            throw new DataFileError(
                `Booking entry #${index + 1} must not contain empty room or guestName values`,
            );
        }

        return { room, guestName };
    });
}

// Read and parse bookings once so other modules can consume typed data.
export async function readBookings(): Promise<Guest[]> {
    const { bookingsPath } = getDataPaths();
    let data: string;

    try {
        data = await readFile(bookingsPath, "utf8");
    } catch {
        throw new DataFileError(`Could not read bookings file at ${bookingsPath}`);
    }

    try {
        return validateBookings(JSON.parse(data));
    } catch (error) {
        if (error instanceof DataFileError) {
            throw error;
        }

        throw new DataFileError("Bookings file must contain valid JSON");
    }
}
