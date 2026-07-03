import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Guest } from "./types";

// Read and parse bookings once so other modules can consume typed data.
export async function readBookings(): Promise<Guest[]> {
    const filePath = path.join(process.cwd(), "bookings.json");
    const data = await readFile(filePath, "utf8");
    return JSON.parse(data) as Guest[];
}
