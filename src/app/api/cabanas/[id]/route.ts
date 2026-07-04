import { NextResponse } from "next/server";
import { getCabanaById } from "@/lib/memory";

type Context = {
    params: Promise<{
        id: string;
    }>;
};

export async function GET(_: Request, { params }: Context) {
    const { id } = await params;
    const cabanaId = Number(id);

    if (!Number.isInteger(cabanaId) || cabanaId < 1) {
        return NextResponse.json({ error: "Invalid cabana id" }, { status: 400 });
    }

    const caban = await getCabanaById(cabanaId);

    if (!caban) {
        return NextResponse.json(
            { error: "Cabana not found" },
            { status: 404 },
        );
    }

    return NextResponse.json(caban);
}
