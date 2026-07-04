export type Tile = "W" | "p" | "#" | "c" | ".";

export type Position = {
    id: number;
    x: number;
    y: number;
};

export type Guest = {
    room: string;
    guestName: string;
};

export type Cabana = Position & {
    available: boolean;
    bookedRoom: string | null;
    guestName: string | null;
};

export type MapResponse = {
    tiles: Tile[][];
    cabanas: Cabana[];
};

export type BookingResponse = {
    success: boolean;
    message: string;
    cabana: Cabana | null;
};

export type Memory = {
    map: Tile[][];
    cabanas: Cabana[];
    bookings: Guest[];
    bookingsByRoom: Map<string, Guest>;
};
