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
};

export type CabanaReservation = {
    cabanaId: number;
    room: string;
    guestName: string;
};

export type MapResponse = {
    tiles: Tile[][];
    cabanas: Cabana[];
};

export type BookingResponse = {
    success: boolean;
    message: string;
    cabana: Pick<Cabana, "id" | "available"> | null;
};
