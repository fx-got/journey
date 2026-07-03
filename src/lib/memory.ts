import { readBookings } from "./bookings";
import { loadMap } from "./map";
import type { Caban, Memory } from "./types";

// Keep a single in-memory snapshot for API reads inside this process.
let memory: Memory | null = null;

function buildRoom(id: number): string {
    // Cabin ids start at 1, while booking rooms start at 101.
    return String(100 + id);
}

export async function getMemory(): Promise<Memory> {
    if (memory) {
        return memory;
    }

    // Load raw files once, then serve normalized data from memory.
    const { rows, cabanas } = await loadMap();
    const bookings = await readBookings();
    const bookingsByRoom = new Map(
        bookings.map((booking) => [booking.room, booking]),
    );

    // Join map positions with booking info so API consumers get one shape.
    const mappedCabanas: Caban[] = cabanas.map((caban) => {
        const room = buildRoom(caban.id);
        const booking = bookingsByRoom.get(room);
        return {
            ...caban,
            room,
            guestName: booking?.guestName ?? null,
        };
    });
    memory = {
        map: rows,
        cabanas: mappedCabanas,
        bookings,
        bookingsByRoom,
    };
    return memory;
}

export function resetMemory(): void {
    memory = null;
}
