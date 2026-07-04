import {
    type MouseEvent,
    useEffect,
    useEffectEvent,
    useId,
    useRef,
} from "react";

import { NoticeBanner } from "@/app/components/notice-banner";
import type {
    BookingSubmitEvent,
    CabanaModalMode,
    Notice,
} from "@/app/lib/resort-types";
import type { Cabana } from "@/lib/types";

type CabanaBookingModalProps = {
    selectedCabana: Cabana;
    room: string;
    guestName: string;
    notice: Notice | null;
    mode: CabanaModalMode;
    submitting: boolean;
    onClose: () => void;
    onRoomChange: (value: string) => void;
    onGuestNameChange: (value: string) => void;
    onSubmit: (event: BookingSubmitEvent) => void | Promise<void>;
};

export function CabanaBookingModal({
    selectedCabana,
    room,
    guestName,
    notice,
    mode,
    submitting,
    onClose,
    onRoomChange,
    onGuestNameChange,
    onSubmit,
}: CabanaBookingModalProps) {
    const titleId = useId();
    const descriptionId = useId();
    const roomInputRef = useRef<HTMLInputElement | null>(null);
    const closeButtonRef = useRef<HTMLButtonElement | null>(null);
    const backdropPointerDownRef = useRef(false);
    const handleClose = useEffectEvent(() => {
        onClose();
    });

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                handleClose();
            }
        }

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    useEffect(() => {
        if (mode === "booking") {
            roomInputRef.current?.focus();
        } else {
            closeButtonRef.current?.focus();
        }
    }, [mode, selectedCabana.id]);

    function handleBackdropMouseDown(event: MouseEvent<HTMLDivElement>) {
        // Only treat a backdrop click as dismiss intent if the gesture started there.
        backdropPointerDownRef.current = event.target === event.currentTarget;
    }

    function handleBackdropClick(event: MouseEvent<HTMLDivElement>) {
        if (
            backdropPointerDownRef.current &&
            event.target === event.currentTarget
        ) {
            onClose();
        }

        backdropPointerDownRef.current = false;
    }

    return (
        <div
            className="fixed inset-0 z-20 flex items-center justify-center bg-[#16121073] px-4 py-8"
            onMouseDown={handleBackdropMouseDown}
            onClick={handleBackdropClick}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={descriptionId}
                className="ui-panel ui-shadow-panel w-full max-w-md rounded-4xl border p-6"
                onClick={(event) => event.stopPropagation()}
            >
                <p className="ui-text-accent text-xs font-semibold uppercase tracking-[0.35em] opacity-70">
                    Cabana booking
                </p>

                {notice ? <NoticeBanner notice={notice} className="mt-4" /> : null}

                <div className="mt-4 space-y-5">
                    <div>
                        <h2 id={titleId} className="ui-text-main text-2xl font-semibold">
                            {mode === "booking"
                                ? `Reserve cabana #${selectedCabana.id}`
                                : `Cabana #${selectedCabana.id} booked`}
                        </h2>
                        {mode === "booking" ? (
                            <p id={descriptionId} className="ui-text-muted mt-2 text-sm leading-6">
                                Enter the guest room number and full name
                                exactly as they appear in the resort booking
                                list.
                            </p>
                        ) : (
                            <p id={descriptionId} className="ui-text-muted mt-2 text-sm leading-6">
                                Your reservation is confirmed. You will be
                                returned to the map automatically.
                            </p>
                        )}
                    </div>

                    <div className="ui-panel-muted ui-text-muted rounded-2xl border p-4 text-sm">
                        <div>
                            <span className="ui-text-soft">Map position:</span>{" "}
                            {selectedCabana.x}, {selectedCabana.y}
                        </div>
                        <div className="mt-1">
                            <span className="ui-text-soft">Status:</span>{" "}
                            {mode === "booking" ? "Available" : "Booked"}
                        </div>
                        {selectedCabana.guestName ? (
                            <div className="mt-1">
                                <span className="ui-text-soft">Guest:</span>{" "}
                                {selectedCabana.guestName}
                            </div>
                        ) : null}
                    </div>

                    {mode === "booking" ? (
                        <form className="space-y-4" onSubmit={onSubmit}>
                            <label className="block">
                                <span className="ui-text-main mb-2 block text-sm font-medium">
                                    Room number
                                </span>
                                <input
                                    ref={roomInputRef}
                                    name="room"
                                    type="text"
                                    autoComplete="off"
                                    required
                                    value={room}
                                    onChange={(event) =>
                                        onRoomChange(event.target.value)
                                    }
                                    className="ui-input w-full rounded-2xl border px-4 py-3 outline-none transition"
                                    placeholder="101"
                                />
                            </label>
                            <label className="block">
                                <span className="ui-text-main mb-2 block text-sm font-medium">
                                    Guest name
                                </span>
                                <input
                                    name="guestName"
                                    type="text"
                                    autoComplete="name"
                                    required
                                    value={guestName}
                                    onChange={(event) =>
                                        onGuestNameChange(event.target.value)
                                    }
                                    className="ui-input w-full rounded-2xl border px-4 py-3 outline-none transition"
                                    placeholder="Alice Smith"
                                />
                            </label>

                            <div className="flex gap-3">
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="ui-button-primary flex-1 rounded-2xl px-4 py-3 font-semibold transition disabled:cursor-not-allowed"
                                >
                                    {submitting ? "Booking..." : "Book cabana"}
                                </button>
                                <button
                                    ref={closeButtonRef}
                                    type="button"
                                    onClick={onClose}
                                    className="ui-button-secondary rounded-2xl border px-4 py-3 font-semibold transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div className="flex gap-3">
                            <button
                                ref={closeButtonRef}
                                type="button"
                                onClick={onClose}
                                className="ui-button-primary flex-1 rounded-2xl px-4 py-3 font-semibold transition disabled:cursor-not-allowed"
                            >
                                Back to map
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
