import type { FormEvent } from "react";

export type Notice = {
    tone: "success" | "error" | "info";
    message: string;
};

export type CabanaModalMode = "booking" | "confirmed";

export type BookingSubmitEvent = FormEvent<HTMLFormElement>;
