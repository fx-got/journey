import { afterEach, describe, expect, it, vi } from "vitest";

import { DataFileError } from "@/lib/data-errors";

const {
    getMemoryMock,
    getCabanaByIdMock,
    bookCabanaMock,
} = vi.hoisted(() => ({
    getMemoryMock: vi.fn(),
    getCabanaByIdMock: vi.fn(),
    bookCabanaMock: vi.fn(),
}));

vi.mock("@/lib/memory", () => ({
    getMemory: getMemoryMock,
    getCabanaById: getCabanaByIdMock,
    bookCabana: bookCabanaMock,
}));

import { GET as getCabanaRoute } from "@/app/api/cabanas/[id]/route";
import { POST as postBookCabanaRoute } from "@/app/api/cabanas/[id]/book/route";
import { GET as getMapRoute } from "@/app/api/map/route";

afterEach(() => {
    vi.clearAllMocks();
});

describe("API routes", () => {
    it("returns the full map payload", async () => {
        getMemoryMock.mockResolvedValue({
            map: [["W"]],
            cabanas: [{ id: 1, x: 0, y: 0, available: true, bookedRoom: null, guestName: null }],
        });

        const response = await getMapRoute();

        expect(response.status).toBe(200);
        await expect(response.json()).resolves.toEqual({
            tiles: [["W"]],
            cabanas: [
                { id: 1, x: 0, y: 0, available: true, bookedRoom: null, guestName: null },
            ],
        });
    });

    it("surfaces map data errors as human-readable responses", async () => {
        getMemoryMock.mockRejectedValue(new DataFileError("Could not read map file", 400));

        const response = await getMapRoute();

        expect(response.status).toBe(400);
        await expect(response.json()).resolves.toEqual({
            message: "Could not read map file",
        });
    });

    it("returns a single cabana by id", async () => {
        getCabanaByIdMock.mockResolvedValue({
            id: 3,
            x: 4,
            y: 5,
            available: false,
            bookedRoom: "101",
            guestName: "Alice Smith",
        });

        const response = await getCabanaRoute(new Request("http://localhost/api/cabanas/3"), {
            params: Promise.resolve({ id: "3" }),
        });

        expect(response.status).toBe(200);
        await expect(response.json()).resolves.toEqual({
            id: 3,
            x: 4,
            y: 5,
            available: false,
            bookedRoom: "101",
            guestName: "Alice Smith",
        });
    });

    it("rejects invalid cabana ids", async () => {
        const response = await getCabanaRoute(new Request("http://localhost/api/cabanas/abc"), {
            params: Promise.resolve({ id: "abc" }),
        });

        expect(response.status).toBe(400);
        await expect(response.json()).resolves.toEqual({ message: "Invalid cabana id" });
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
                bookedRoom: "101",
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
        await expect(response.json()).resolves.toMatchObject({
            success: true,
            message: "Cabana booked successfully",
            cabana: { id: 1, available: false },
        });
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
