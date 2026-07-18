import { readBookings } from "./bookings";
import { loadMap } from "./map";
import type { Cabana, CabanaReservation, Guest, Tile } from "./types";

type Memory = {
    map: Tile[][];
    cabanas: Cabana[];
    reservations: CabanaReservation[];
    bookingsByRoom: Map<string, Guest>;
};

// Keep a single in-memory snapshot for API reads inside this process.
let memoryPromise: Promise<Memory> | null = null;

async function initializeMemory(): Promise<Memory> {
    const [{ rows, cabanas }, bookings] = await Promise.all([
        loadMap(),
        readBookings(),
    ]);
    const bookingsByRoom = new Map(
        bookings.map((booking) => [booking.room, booking]),
    );

    // Public cabana state never contains guest or room details.
    const mappedCabanas: Cabana[] = cabanas.map((caban) => {
        return {
            ...caban,
            available: true,
        };
    });
    return {
        map: rows,
        cabanas: mappedCabanas,
        reservations: [],
        bookingsByRoom,
    };
}

export async function getMemory(): Promise<Memory> {
    memoryPromise ??= initializeMemory();

    try {
        return await memoryPromise;
    } catch (error) {
        memoryPromise = null;
        throw error;
    }
}

export function resetMemory(): void {
    memoryPromise = null;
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
    memory.reservations.push({
        cabanaId: cabana.id,
        room: booking.room,
        guestName: booking.guestName,
    });

    return {
        status: 200,
        message: "Cabana booked successfully",
        cabana,
    };
}
