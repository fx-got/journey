import { useMemo } from "react";

import {
    getPathSprite,
    getPoolBounds,
    TILE_SIZE,
    tileBackgrounds,
} from "@/app/lib/resort-map";
import { NoticeBanner } from "@/app/components/notice-banner";
import type { Notice } from "@/app/lib/resort-types";
import type { Cabana, MapResponse } from "@/lib/types";

type ResortMapSectionProps = {
    notice: Notice | null;
    loadingMap: boolean;
    mapData: MapResponse | null;
    selectedCabana: Cabana | null;
    onCabanaClick: (cabana: Cabana) => void;
};

export function ResortMapSection({
    notice,
    loadingMap,
    mapData,
    selectedCabana,
    onCabanaClick,
}: ResortMapSectionProps) {
    const cabanasByPosition = useMemo(() => {
        return new Map(
            (mapData?.cabanas ?? []).map((cabana) => [
                `${cabana.x}:${cabana.y}`,
                cabana,
            ]),
        );
    }, [mapData]);

    const poolBounds = useMemo(() => {
        return mapData ? getPoolBounds(mapData.tiles) : null;
    }, [mapData]);

    const columns = mapData?.tiles[0]?.length ?? 0;
    const rows = mapData?.tiles.length ?? 0;

    return (
        <section className="ui-panel ui-shadow-panel rounded-4xl border p-6 backdrop-blur xl:flex-1">
            <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="ui-text-accent text-xs font-semibold uppercase tracking-[0.35em] opacity-70">
                        Journey Resort
                    </p>
                    <h1 className="ui-text-main pt-3 text-3xl font-semibold">
                        Poolside cabana map
                    </h1>
                </div>
            </div>

            {notice ? <NoticeBanner notice={notice} className="mb-4" /> : null}

            <div className="ui-panel-muted overflow-auto rounded-3xl border p-3">
                {loadingMap || !mapData ? (
                    <div className="ui-text-soft ui-border flex min-h-130 items-center justify-center rounded-[1.25rem] border border-dashed text-sm">
                        Loading resort map...
                    </div>
                ) : (
                    <div
                        className="relative mx-auto"
                        style={{
                            width: columns * TILE_SIZE,
                            height: rows * TILE_SIZE,
                        }}
                    >
                        <div
                            className="grid"
                            style={{
                                gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                            }}
                        >
                            {mapData.tiles.flatMap((row, y) =>
                                row.map((tile, x) => {
                                    const cabana = cabanasByPosition.get(
                                        `${x}:${y}`,
                                    );
                                    const pathSprite =
                                        tile === "#"
                                            ? getPathSprite(mapData.tiles, x, y)
                                            : null;
                                    const tileClassName = `ui-border-soft relative overflow-hidden border text-left ${
                                        cabana
                                            ? "cursor-pointer transition hover:z-10 hover:scale-[1.03]"
                                            : "cursor-default"
                                    } ${
                                        cabana &&
                                        selectedCabana?.id === cabana.id
                                            ? "z-10 ui-ring-accent"
                                            : ""
                                    }`;
                                    const tileStyle = {
                                        width: TILE_SIZE,
                                        height: TILE_SIZE,
                                        backgroundImage:
                                            tile === "."
                                                ? tileBackgrounds[tile]
                                                : tile === "p"
                                                  ? "url('/assets/textureWater.png')"
                                                  : tile === "c"
                                                    ? "url('/assets/parchmentBasic.png')"
                                                    : tile === "W"
                                                      ? "url('/assets/parchmentBasic.png')"
                                                      : `url('${pathSprite?.image ?? "/assets/arrowEnd.png"}')`,
                                        backgroundSize:
                                            tile === "#"
                                                ? "cover"
                                                : tile === "."
                                                  ? "260px 260px"
                                                  : "cover",
                                        backgroundPosition: "center",
                                        transform:
                                            tile === "#"
                                                ? `rotate(${pathSprite?.rotation ?? 0}deg)`
                                                : undefined,
                                    };
                                    const tileContent = (
                                        <>
                                            <div
                                                className="absolute inset-0"
                                                style={{
                                                    background:
                                                        tile === "p"
                                                            ? "linear-gradient(180deg, #ffffff1a, #0000002e)"
                                                            : tile === "."
                                                              ? "#4f403429"
                                                              : cabana &&
                                                                  !cabana.available
                                                                ? "#d6909d42"
                                                                : undefined,
                                                }}
                                            />

                                            {tile === "c" ? (
                                                <div className="absolute inset-0 flex items-center justify-center">
                                                    <div
                                                        className="p-1 shadow-lg"
                                                        style={{
                                                            backgroundColor:
                                                                "#f6efe4cc",
                                                            borderRadius: 9999,
                                                        }}
                                                    >
                                                        <div
                                                            className="h-10 w-10 bg-contain bg-center bg-no-repeat"
                                                            style={{
                                                                backgroundImage:
                                                                    "url('/assets/houseChimney.png')",
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            ) : null}

                                            {cabana ? (
                                                <>
                                                    <div className="absolute inset-0 flex items-center justify-center">
                                                        <div
                                                            className="h-11 w-11 bg-contain bg-center bg-no-repeat drop-shadow-[0_8px_12px_#00000059]"
                                                            style={{
                                                                backgroundImage:
                                                                    "url('/assets/cabana.png')",
                                                                filter: cabana.available
                                                                    ? undefined
                                                                    : "grayscale(0.25) brightness(0.78)",
                                                            }}
                                                        />
                                                    </div>
                                                    <div
                                                        className={`absolute left-1 top-1 rounded-full px-1 py-0.5 text-[8px] font-semibold uppercase tracking-[0.08em] ${
                                                            cabana.available
                                                                ? "ui-badge-open"
                                                                : "ui-badge-booked"
                                                        }`}
                                                    >
                                                        {cabana.available
                                                            ? "Open"
                                                            : "Booked"}
                                                    </div>
                                                    <div className="ui-cabana-id absolute bottom-1 left-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium">
                                                        #{cabana.id}
                                                    </div>
                                                </>
                                            ) : null}
                                        </>
                                    );

                                    if (!cabana) {
                                        return (
                                            <div
                                                key={`${x}-${y}`}
                                                aria-hidden="true"
                                                className={tileClassName}
                                                style={tileStyle}
                                            >
                                                {tileContent}
                                            </div>
                                        );
                                    }

                                    return (
                                        <button
                                            key={`${x}-${y}`}
                                            type="button"
                                            aria-label={`Cabana #${cabana.id} ${
                                                cabana.available
                                                    ? "available"
                                                    : "booked"
                                            }`}
                                            onClick={() => onCabanaClick(cabana)}
                                            className={tileClassName}
                                            style={tileStyle}
                                        >
                                            {tileContent}
                                        </button>
                                    );
                                }),
                            )}
                        </div>

                        {poolBounds ? (
                            <div
                                className="pointer-events-none absolute opacity-85"
                                style={{
                                    left: poolBounds.left,
                                    top: poolBounds.top,
                                    width: poolBounds.width,
                                    height: poolBounds.height,
                                }}
                            >
                                <div className="flex h-full items-center justify-center">
                                    <div
                                        className="h-28 w-56 bg-contain bg-center bg-no-repeat drop-shadow-[0_18px_20px_#00000038]"
                                        style={{
                                            backgroundImage:
                                                "url('/assets/pool.png')",
                                        }}
                                    />
                                </div>
                            </div>
                        ) : null}
                    </div>
                )}
            </div>
        </section>
    );
}
