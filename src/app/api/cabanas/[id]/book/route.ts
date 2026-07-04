import { NextResponse } from "next/server";
import { getErrorResponse } from "@/lib/data-errors";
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

    let body: BookCabanaRequest;

    try {
        body = (await request.json()) as BookCabanaRequest;
    } catch {
        return NextResponse.json(
            { message: "Request body must be valid JSON" },
            { status: 400 },
        );
    }

    const room = body.room?.trim();
    const guestName = body.guestName?.trim();

    if (!room || !guestName) {
        return NextResponse.json(
            { message: "Room number and guest name are required" },
            { status: 400 },
        );
    }

    let result;

    try {
        result = await bookCabana(cabanaId, room, guestName);
    } catch (error) {
        const response = getErrorResponse(error);
        return NextResponse.json(
            { message: response.message, success: false, cabana: null },
            { status: response.status },
        );
    }

    return NextResponse.json(
        {
            success: result.status === 200,
            message: result.message,
            cabana: result.cabana ?? null,
        },
        { status: result.status },
    );
}
