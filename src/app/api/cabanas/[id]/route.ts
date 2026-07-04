import { NextResponse } from "next/server";
import { getErrorResponse } from "@/lib/data-errors";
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
        return NextResponse.json(
            { message: "Invalid cabana id" },
            { status: 400 },
        );
    }

    let caban;

    try {
        caban = await getCabanaById(cabanaId);
    } catch (error) {
        const response = getErrorResponse(error);
        return NextResponse.json(
            { message: response.message },
            { status: response.status },
        );
    }

    if (!caban) {
        return NextResponse.json(
            { message: "Cabana not found" },
            { status: 404 },
        );
    }

    return NextResponse.json(caban);
}
