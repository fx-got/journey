import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { DataFileError } from "@/lib/data-errors";
import { readBookings } from "@/lib/bookings";

const tempDirs: string[] = [];

async function createBookingsFile(contents: string) {
    const dir = await mkdtemp(path.join(tmpdir(), "journey-bookings-"));
    tempDirs.push(dir);

    const filePath = path.join(dir, "bookings.json");
    await writeFile(filePath, contents, "utf8");
    process.env.JOURNEY_BOOKINGS_PATH = filePath;

    return filePath;
}

afterEach(async () => {
    delete process.env.JOURNEY_BOOKINGS_PATH;

    await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

describe("readBookings", () => {
    it("loads and trims valid guest entries", async () => {
        await createBookingsFile(
            JSON.stringify([{ room: " 101 ", guestName: " Alice Smith " }]),
        );

        await expect(readBookings()).resolves.toEqual([
            { room: "101", guestName: "Alice Smith" },
        ]);
    });

    it("rejects malformed JSON", async () => {
        await createBookingsFile("{invalid json}");

        await expect(readBookings()).rejects.toEqual(
            new DataFileError("Bookings file must contain valid JSON"),
        );
    });

    it("rejects entries with missing fields", async () => {
        await createBookingsFile(JSON.stringify([{ room: "101" }]));

        await expect(readBookings()).rejects.toEqual(
            new DataFileError(
                "Booking entry #1 must include string room and guestName fields",
            ),
        );
    });

    it("rejects empty guest fields", async () => {
        await createBookingsFile(
            JSON.stringify([{ room: "   ", guestName: "Alice Smith" }]),
        );

        await expect(readBookings()).rejects.toEqual(
            new DataFileError(
                "Booking entry #1 must not contain empty room or guestName values",
            ),
        );
    });

    it("reports a missing bookings file", async () => {
        process.env.JOURNEY_BOOKINGS_PATH = path.join(
            tmpdir(),
            "journey-missing-bookings.json",
        );

        await expect(readBookings()).rejects.toThrow("Could not read bookings file");
    });
});
