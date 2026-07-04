import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import Home from "@/app/page";
import type { Cabana, MapResponse } from "@/lib/types";

const baseCabana: Cabana = {
    id: 1,
    x: 1,
    y: 1,
    available: true,
    bookedRoom: null,
    guestName: null,
};

const initialMap: MapResponse = {
    tiles: [
        [".", ".", "."],
        [".", "W", "."],
        [".", "p", "."],
    ],
    cabanas: [baseCabana],
};

function jsonResponse(body: unknown, init?: ResponseInit) {
    return new Response(JSON.stringify(body), {
        headers: { "Content-Type": "application/json" },
        ...init,
    });
}

describe("Home page", () => {
    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
        vi.useRealTimers();
    });

    it("loads the map, books a cabana, refreshes the map, and returns to the map view", async () => {
        const fetchMock = vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>();

        fetchMock
            .mockResolvedValueOnce(jsonResponse(initialMap))
            .mockResolvedValueOnce(
                jsonResponse({
                    success: true,
                    message: "Cabana booked successfully",
                    cabana: {
                        ...baseCabana,
                        available: false,
                        bookedRoom: "101",
                        guestName: "Alice Smith",
                    },
                }),
            )
            .mockResolvedValueOnce(
                jsonResponse({
                    ...initialMap,
                    cabanas: [
                        {
                            ...baseCabana,
                            available: false,
                            bookedRoom: "101",
                            guestName: "Alice Smith",
                        },
                    ],
                }),
            );

        vi.stubGlobal("fetch", fetchMock);

        render(<Home />);

        const cabanaButton = await screen.findByRole("button", {
            name: "Cabana #1 available",
        });

        const user = userEvent.setup();

        await user.click(cabanaButton);
        await user.type(
            screen.getByLabelText(/Room number/i),
            "101",
        );
        await user.type(
            screen.getByLabelText(/Guest name/i),
            "Alice Smith",
        );
        await user.click(
            screen.getByRole("button", { name: "Book cabana" }),
        );

        expect(await screen.findByText(/Your reservation is confirmed/i)).toBeInTheDocument();
        expect(screen.getByText("Alice Smith")).toBeInTheDocument();
        expect(fetchMock).toHaveBeenNthCalledWith(1, "/api/map", { cache: "no-store" });
        expect(fetchMock).toHaveBeenNthCalledWith(
            2,
            "/api/cabanas/1/book",
            expect.objectContaining({ method: "POST" }),
        );
        expect(fetchMock).toHaveBeenNthCalledWith(3, "/api/map", { cache: "no-store" });

        await waitFor(() => {
            expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        }, { timeout: 2500 });

        expect(screen.getByRole("button", { name: "Cabana #1 booked" })).toBeInTheDocument();
        expect(screen.getByText("Cabana booked successfully")).toBeInTheDocument();
    }, 10000);

    it("shows an informational notice when a booked cabana is clicked", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn().mockResolvedValue(
                jsonResponse({
                    ...initialMap,
                    cabanas: [{ ...baseCabana, available: false }],
                }),
            ),
        );

        render(<Home />);

        const cabanaButton = await screen.findByRole("button", {
            name: "Cabana #1 booked",
        });
        await userEvent.setup().click(cabanaButton);

        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        expect(screen.getByText("This cabana is not available.")).toBeInTheDocument();
    });

    it("shows API validation errors during booking", async () => {
        const fetchMock = vi
            .fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>()
            .mockResolvedValueOnce(jsonResponse(initialMap))
            .mockResolvedValueOnce(
                jsonResponse(
                    {
                        success: false,
                        message: "Room number and guest name do not match our records",
                        cabana: null,
                    },
                    { status: 400 },
                ),
            );

        vi.stubGlobal("fetch", fetchMock);

        render(<Home />);

        const user = userEvent.setup();

        await user.click(
            await screen.findByRole("button", { name: "Cabana #1 available" }),
        );
        await user.type(
            screen.getByLabelText(/Room number/i),
            "101",
        );
        await user.type(
            screen.getByLabelText(/Guest name/i),
            "Wrong Name",
        );
        await user.click(
            screen.getByRole("button", { name: "Book cabana" }),
        );

        expect(
            await screen.findByText("Room number and guest name do not match our records"),
        ).toBeInTheDocument();
        expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("surfaces server-side map load errors", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn().mockResolvedValue(
                jsonResponse(
                    { message: "Could not read map file at /tmp/missing-map.ascii" },
                    { status: 400 },
                ),
            ),
        );

        render(<Home />);

        expect(
            await screen.findByText("Could not read map file at /tmp/missing-map.ascii"),
        ).toBeInTheDocument();
    });
});
