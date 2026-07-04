import { readBookings } from "./bookings";
import { loadMap } from "./map";
import type { Cabana, Memory } from "./types";

// Keep a single in-memory snapshot for API reads inside this process.
let memory: Memory | null = null;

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

    // Cabanas start as available; the guest list is only used for validation.
    const mappedCabanas: Cabana[] = cabanas.map((caban) => {
        return {
            ...caban,
            available: true,
            bookedRoom: null,
            guestName: null,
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

export async function getCabanaById(id: number): Promise<Cabana | undefined> {
    const memory = await getMemory();
    return memory.cabanas.find((caban) => caban.id === id);
}

export async function bookCabana(
    id: number,
    room: string,
    guestName: string,
): Promise<{
    status: number;
    message: string;
    cabana?: Cabana;
}> {
    const memory = await getMemory();
    const cabana = memory.cabanas.find((item) => item.id === id);

    if (!cabana) {
        return { status: 404, message: "Cabana not found" };
    }

    if (!cabana.available) {
        return { status: 409, message: "This cabana is not available" };
    }

    const normalizedRoom = room.trim();
    const normalizedGuestName = guestName.trim().toLowerCase();
    const booking = memory.bookingsByRoom.get(normalizedRoom);

    if (
        !booking ||
        booking.guestName.trim().toLowerCase() !== normalizedGuestName
    ) {
        return {
            status: 400,
            message: "Room number and guest name do not match our records",
        };
    }

    cabana.available = false;
    cabana.bookedRoom = booking.room;
    cabana.guestName = booking.guestName;

    return {
        status: 200,
        message: "Cabana booked successfully",
        cabana,
    };
}
