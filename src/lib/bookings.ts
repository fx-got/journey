import { readFile } from "node:fs/promises";
import { getDataPaths } from "./data-paths";
import type { Guest } from "./types";

// Read and parse bookings once so other modules can consume typed data.
export async function readBookings(): Promise<Guest[]> {
    const data = await readFile(getDataPaths().bookingsPath, "utf8");
    return JSON.parse(data) as Guest[];
}
