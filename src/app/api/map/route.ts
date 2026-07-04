import { NextResponse } from "next/server";
import { getMemory } from "@/lib/memory";

export async function GET() {
    const memory = await getMemory();
    return NextResponse.json({
        tiles: memory.map,
        cabanas: memory.cabanas,
    });
}
