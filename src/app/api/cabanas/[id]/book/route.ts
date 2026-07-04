import { NextResponse } from "next/server";
import { bookCabana } from "@/lib/memory";

type Context = {
    params: Promise<{
        id: string;
    }>;
};

type BookCabanaRequest = {
    room?: string;
    guestName?: string;
};

export async function POST(request: Request, { params }: Context) {
    const { id } = await params;
    const cabanaId = Number(id);

    if (!Number.isInteger(cabanaId) || cabanaId < 1) {
        return NextResponse.json({ message: "Invalid cabana id" }, { status: 400 });
    }

    const body = (await request.json()) as BookCabanaRequest;
    const room = body.room?.trim();
    const guestName = body.guestName?.trim();

    if (!room || !guestName) {
        return NextResponse.json(
            { message: "Room number and guest name are required" },
            { status: 400 },
        );
    }

    const result = await bookCabana(cabanaId, room, guestName);

    return NextResponse.json(
        {
            success: result.status === 200,
            message: result.message,
            cabana: result.cabana ?? null,
        },
        { status: result.status },
    );
}
