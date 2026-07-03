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

export type Caban = Position & {
    room: string;
    guestName: string | null;
};

export type Memory = {
    map: Tile[][];
    cabanas: Caban[];
    bookings: Guest[];
    bookingsByRoom: Map<string, Guest>;
};
