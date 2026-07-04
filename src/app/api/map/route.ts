import { NextResponse } from "next/server";
import { getErrorResponse } from "@/lib/data-errors";
import { getMemory } from "@/lib/memory";

export async function GET() {
    try {
        const memory = await getMemory();

        return NextResponse.json({
            tiles: memory.map,
            cabanas: memory.cabanas,
        });
    } catch (error) {
        const response = getErrorResponse(error);
        return NextResponse.json(
            { message: response.message },
            { status: response.status },
        );
    }
}
