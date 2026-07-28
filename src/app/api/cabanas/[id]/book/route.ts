import { NextResponse } from "next/server";
import { getErrorResponse } from "@/lib/data-errors";
import { bookCabana } from "@/lib/memory";

type Context = {
  params: Promise<{
    id: string;
  }>;
};

type BookCabanaRequest = {
  room?: unknown;
  guestName?: unknown;
};

const MAX_ROOM_LENGTH = 20;
const MAX_GUEST_NAME_LENGTH = 100;

function badRequest(message: string) {
  return NextResponse.json(
    { success: false, message, cabana: null },
    { status: 400 },
  );
}

export async function POST(request: Request, { params }: Context) {
  const { id } = await params;
  const cabanaId = Number(id);

  if (!Number.isInteger(cabanaId) || cabanaId < 1) {
    return badRequest("Invalid cabana id");
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return badRequest("Request body must be valid JSON");
  }

  if (typeof body !== "object" || body === null) {
    return badRequest("Request body must be an object");
  }

  const { room: rawRoom, guestName: rawGuestName } = body as BookCabanaRequest;

  if (typeof rawRoom !== "string" || typeof rawGuestName !== "string") {
    return badRequest("Room number and guest name must be strings");
  }

  const room = rawRoom.trim();
  const guestName = rawGuestName.trim();

  if (!room || !guestName) {
    return badRequest("Room number and guest name are required");
  }

  if (
    room.length > MAX_ROOM_LENGTH ||
    guestName.length > MAX_GUEST_NAME_LENGTH
  ) {
    return badRequest("Room number or guest name is too long");
  }

  let result: Awaited<ReturnType<typeof bookCabana>>;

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
      cabana: result.cabana
        ? {
            id: result.cabana.id,
            available: result.cabana.available,
          }
        : null,
    },
    { status: result.status },
  );
}
