import { afterEach, describe, expect, it } from "vitest";

import { bookCabana, getMemory, resetMemory } from "@/lib/memory";

afterEach(() => {
    resetMemory();
});

describe("memory booking flow", () => {
    it("loads map and guest data into memory", async () => {
        const memory = await getMemory();

        expect(memory.map.length).toBeGreaterThan(0);
        expect(memory.cabanas.length).toBeGreaterThan(0);
        expect(memory.bookingsByRoom.get("101")?.guestName).toBe("Alice Smith");
        expect(memory.reservations).toEqual([]);
    });

    it("books with trimmed room and case-insensitive, trimmed guest name", async () => {
        const result = await bookCabana(1, " 101 ", "  aLiCe SmItH  ");

        expect(result).toMatchObject({
            status: 200,
            message: "Cabana booked successfully",
        });
        expect(result.cabana).toMatchObject({
            id: 1,
            available: false,
        });
        expect((await getMemory()).reservations).toContainEqual({
            cabanaId: 1,
            room: "101",
            guestName: "Alice Smith",
        });
    });

    it("rejects guest details that do not match the booking file", async () => {
        await expect(bookCabana(1, "101", "Wrong Name")).resolves.toEqual({
            status: 400,
            message: "Room number and guest name do not match our records",
        });
    });

    it("rejects a room that does not exist", async () => {
        await expect(bookCabana(1, "999", "Alice Smith")).resolves.toEqual({
            status: 400,
            message: "Room number and guest name do not match our records",
        });
    });

    it("rejects unexpected characters that do not match guest records", async () => {
        await expect(
            bookCabana(1, "101<script>", "Аліса 💥"),
        ).resolves.toEqual({
            status: 400,
            message: "Room number and guest name do not match our records",
        });
    });

    it("rejects a cabana that does not exist", async () => {
        await expect(bookCabana(9999, "101", "Alice Smith")).resolves.toEqual({
            status: 404,
            message: "Cabana not found",
        });
    });

    it("prevents double-booking the same cabana", async () => {
        await bookCabana(1, "101", "Alice Smith");

        await expect(bookCabana(1, "102", "Bob Jones")).resolves.toEqual({
            status: 409,
            message: "This cabana is not available",
        });
    });

    it("allows only one of two concurrent bookings for the same cabana", async () => {
        const results = await Promise.all([
            bookCabana(1, "101", "Alice Smith"),
            bookCabana(1, "102", "Bob Jones"),
        ]);

        expect(results.map((result) => result.status).sort()).toEqual([200, 409]);
        expect((await getMemory()).reservations).toHaveLength(1);
    });

});
