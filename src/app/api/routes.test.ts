import { afterEach, describe, expect, it, vi } from "vitest";

import { DataFileError } from "@/lib/data-errors";

const {
    getMemoryMock,
    bookCabanaMock,
} = vi.hoisted(() => ({
    getMemoryMock: vi.fn(),
    bookCabanaMock: vi.fn(),
}));

vi.mock("@/lib/memory", () => ({
    getMemory: getMemoryMock,
    bookCabana: bookCabanaMock,
}));

import { POST as postBookCabanaRoute } from "@/app/api/cabanas/[id]/book/route";
import { GET as getMapRoute } from "@/app/api/map/route";

afterEach(() => {
    vi.clearAllMocks();
});

describe("API routes", () => {
    it("returns the full map payload", async () => {
        getMemoryMock.mockResolvedValue({
            map: [["W"]],
            cabanas: [
                {
                    id: 1,
                    x: 0,
                    y: 0,
                    available: true,
                    bookedRoom: "101",
                    guestName: "Alice Smith",
                },
            ],
        });

        const response = await getMapRoute();

        expect(response.status).toBe(200);
        const body = await response.json();
        expect(body).toEqual({
            tiles: [["W"]],
            cabanas: [
                { id: 1, x: 0, y: 0, available: true },
            ],
        });
        expect(body.cabanas[0]).not.toHaveProperty("guestName");
        expect(body.cabanas[0]).not.toHaveProperty("bookedRoom");
    });

    it("surfaces map data errors as human-readable responses", async () => {
        getMemoryMock.mockRejectedValue(new DataFileError("Could not read map file", 400));

        const response = await getMapRoute();

        expect(response.status).toBe(400);
        await expect(response.json()).resolves.toEqual({
            message: "Could not read map file",
        });
    });

    it.each([
        {},
        { room: "", guestName: "Alice Smith" },
        { room: "101", guestName: "" },
        { room: "   ", guestName: "Alice Smith" },
        { room: "101", guestName: "   " },
    ])("rejects empty booking values: %o", async (requestBody) => {
        const response = await postBookCabanaRoute(
            new Request("http://localhost/api/cabanas/1/book", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestBody),
            }),
            { params: Promise.resolve({ id: "1" }) },
        );

        expect(response.status).toBe(400);
        expect(bookCabanaMock).not.toHaveBeenCalled();
    });

    it("returns a not-found response for an unknown cabana", async () => {
        bookCabanaMock.mockResolvedValue({
            status: 404,
            message: "Cabana not found",
        });

        const response = await postBookCabanaRoute(
            new Request("http://localhost/api/cabanas/9999/book", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    room: "101",
                    guestName: "Alice Smith",
                }),
            }),
            { params: Promise.resolve({ id: "9999" }) },
        );

        expect(response.status).toBe(404);
        await expect(response.json()).resolves.toEqual({
            success: false,
            message: "Cabana not found",
            cabana: null,
        });
    });

    it("handles data-file failures in the booking endpoint", async () => {
        bookCabanaMock.mockRejectedValue(
            new DataFileError("Could not read bookings file", 500),
        );

        const response = await postBookCabanaRoute(
            new Request("http://localhost/api/cabanas/1/book", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    room: "101",
                    guestName: "Alice Smith",
                }),
            }),
            { params: Promise.resolve({ id: "1" }) },
        );

        expect(response.status).toBe(500);
        await expect(response.json()).resolves.toEqual({
            success: false,
            message: "Could not read bookings file",
            cabana: null,
        });
    });

    it("rejects non-string and excessively long booking values", async () => {
        const unusualResponse = await postBookCabanaRoute(
            new Request("http://localhost/api/cabanas/1/book", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ room: 101, guestName: ["Alice"] }),
            }),
            { params: Promise.resolve({ id: "1" }) },
        );
        const longResponse = await postBookCabanaRoute(
            new Request("http://localhost/api/cabanas/1/book", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    room: "1".repeat(21),
                    guestName: "A".repeat(101),
                }),
            }),
            { params: Promise.resolve({ id: "1" }) },
        );

        expect(unusualResponse.status).toBe(400);
        expect(longResponse.status).toBe(400);
        expect(bookCabanaMock).not.toHaveBeenCalled();
    });

    it("books a cabana through the POST route", async () => {
        bookCabanaMock.mockResolvedValue({
            status: 200,
            message: "Cabana booked successfully",
            cabana: {
                id: 1,
                x: 0,
                y: 0,
                available: false,
                room: "101",
                guestName: "Alice Smith",
            },
        });

        const response = await postBookCabanaRoute(
            new Request("http://localhost/api/cabanas/1/book", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ room: "101", guestName: "Alice Smith" }),
            }),
            { params: Promise.resolve({ id: "1" }) },
        );

        expect(bookCabanaMock).toHaveBeenCalledWith(1, "101", "Alice Smith");
        expect(response.status).toBe(200);
        const body = await response.json();
        expect(body).toEqual({
            success: true,
            message: "Cabana booked successfully",
            cabana: { id: 1, available: false },
        });
        expect(body.cabana).not.toHaveProperty("guestName");
        expect(body.cabana).not.toHaveProperty("room");
    });

    it("rejects malformed booking JSON bodies", async () => {
        const response = await postBookCabanaRoute(
            new Request("http://localhost/api/cabanas/1/book", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: "{invalid json}",
            }),
            { params: Promise.resolve({ id: "1" }) },
        );

        expect(response.status).toBe(400);
        await expect(response.json()).resolves.toEqual({
            message: "Request body must be valid JSON",
        });
    });
});
