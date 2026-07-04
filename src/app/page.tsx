"use client";

import { useEffect, useState } from "react";

import { CabanaBookingModal } from "@/app/components/cabana-booking-modal";
import { ResortMapSection } from "@/app/components/resort-map-section";
import type {
    CabanaModalMode,
    Notice,
    BookingSubmitEvent,
} from "@/app/lib/resort-types";
import type {
    BookingResponse,
    Cabana,
    MapResponse,
} from "@/lib/types";

const BOOKING_SUCCESS_REDIRECT_DELAY_MS = 1500;

type ApiMessageResponse = {
    message?: string;
};

async function getResponseMessage(
    response: Response,
    fallbackMessage: string,
): Promise<string> {
    // Surface server-side validation messages when the API returned one.
    try {
        const data = (await response.json()) as ApiMessageResponse;
        return data.message?.trim() || fallbackMessage;
    } catch {
        return fallbackMessage;
    }
}

async function fetchMap(): Promise<MapResponse> {
    const response = await fetch("/api/map", { cache: "no-store" });

    if (!response.ok) {
        throw new Error(
            await getResponseMessage(response, "Failed to load resort map"),
        );
    }

    return (await response.json()) as MapResponse;
}

export default function Home() {
    const [mapData, setMapData] = useState<MapResponse | null>(null);
    const [selectedCabana, setSelectedCabana] = useState<Cabana | null>(null);
    const [room, setRoom] = useState("");
    const [guestName, setGuestName] = useState("");
    const [notice, setNotice] = useState<Notice | null>(null);
    const [loadingMap, setLoadingMap] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [modalMode, setModalMode] = useState<CabanaModalMode>("booking");

    useEffect(() => {
        let cancelled = false;

        async function load() {
            setLoadingMap(true);

            try {
                const data = await fetchMap();

                if (!cancelled) {
                    setMapData(data);
                }
            } catch (error) {
                if (!cancelled) {
                    setNotice({
                        tone: "error",
                        message:
                            error instanceof Error
                                ? error.message
                                : "Failed to load resort map",
                    });
                }
            } finally {
                if (!cancelled) {
                    setLoadingMap(false);
                }
            }
        }

        void load();

        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        if (
            !selectedCabana ||
            modalMode !== "confirmed" ||
            notice?.tone !== "success"
        ) {
            return;
        }

        const timeoutId = window.setTimeout(() => {
            setSelectedCabana(null);
        }, BOOKING_SUCCESS_REDIRECT_DELAY_MS);

        return () => {
            window.clearTimeout(timeoutId);
        };
    }, [modalMode, notice, selectedCabana]);

    async function refreshMap() {
        const data = await fetchMap();
        setMapData(data);

        if (selectedCabana) {
            const nextCabana = data.cabanas.find(
                (cabana) => cabana.id === selectedCabana.id,
            );
            setSelectedCabana(nextCabana ?? null);
        }
    }

    function handleCabanaClick(cabana: Cabana) {
        if (!cabana.available) {
            setSelectedCabana(null);
            setNotice({
                tone: "info",
                message: "This cabana is not available.",
            });
            return;
        }

        setNotice(null);
        setRoom("");
        setGuestName("");
        setModalMode("booking");
        setSelectedCabana(cabana);
    }

    function handleModalClose() {
        setSelectedCabana(null);
        setModalMode("booking");
    }

    async function handleBookingSubmit(event: BookingSubmitEvent) {
        event.preventDefault();

        if (!selectedCabana) {
            return;
        }

        setSubmitting(true);
        setNotice(null);

        try {
            const response = await fetch(
                `/api/cabanas/${selectedCabana.id}/book`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ room, guestName }),
                },
            );

            const result = (await response.json()) as BookingResponse;

            if (!response.ok) {
                setNotice({ tone: "error", message: result.message });
                return;
            }

            setModalMode("confirmed");
            setRoom("");
            setGuestName("");

            try {
                // Booking already succeeded; a refresh failure should not look like a failed POST.
                await refreshMap();
                setNotice({ tone: "success", message: result.message });
            } catch (error) {
                setNotice({
                    tone: "success",
                    message:
                        `${result.message} The booking was saved, but the map could not be refreshed: ` +
                        (error instanceof Error
                            ? error.message
                            : "Failed to load resort map"),
                });
            }
        } catch (error) {
            setNotice({
                tone: "error",
                message:
                    error instanceof Error
                        ? error.message
                        : "Booking failed. Please try again.",
            });
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <main className="ui-canvas min-h-screen px-4 py-8 sm:px-8">
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 xl:flex-row">
                <ResortMapSection
                    notice={selectedCabana ? null : notice}
                    loadingMap={loadingMap}
                    mapData={mapData}
                    selectedCabana={selectedCabana}
                    onCabanaClick={handleCabanaClick}
                />

                {selectedCabana ? (
                    <CabanaBookingModal
                        selectedCabana={selectedCabana}
                        room={room}
                        guestName={guestName}
                        notice={notice}
                        mode={modalMode}
                        submitting={submitting}
                        onClose={handleModalClose}
                        onRoomChange={setRoom}
                        onGuestNameChange={setGuestName}
                        onSubmit={handleBookingSubmit}
                    />
                ) : null}
            </div>
        </main>
    );
}
