import { afterEach, describe, expect, it } from "vitest";

import { bookCabana, getCabanaById, getMemory, resetMemory } from "@/lib/memory";

afterEach(() => {
    resetMemory();
});

describe("memory booking flow", () => {
    it("loads map and guest data into memory", async () => {
        const memory = await getMemory();

        expect(memory.map.length).toBeGreaterThan(0);
        expect(memory.cabanas.length).toBeGreaterThan(0);
        expect(memory.bookingsByRoom.get("101")?.guestName).toBe("Alice Smith");
    });

    it("books an available cabana for a matching guest", async () => {
        const result = await bookCabana(1, "101", "alice smith");

        expect(result).toMatchObject({
            status: 200,
            message: "Cabana booked successfully",
        });
        expect(result.cabana).toMatchObject({
            id: 1,
            available: false,
            bookedRoom: "101",
            guestName: "Alice Smith",
        });
    });

    it("rejects guest details that do not match the booking file", async () => {
        await expect(bookCabana(1, "101", "Wrong Name")).resolves.toEqual({
            status: 400,
            message: "Room number and guest name do not match our records",
        });
    });

    it("prevents double-booking the same cabana", async () => {
        await bookCabana(1, "101", "Alice Smith");

        await expect(bookCabana(1, "102", "Bob Jones")).resolves.toEqual({
            status: 409,
            message: "This cabana is not available",
        });
    });

    it("returns undefined for unknown cabana ids", async () => {
        await expect(getCabanaById(9999)).resolves.toBeUndefined();
    });
});
