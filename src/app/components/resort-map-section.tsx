import { useMemo } from "react";
import { NoticeBanner } from "@/app/components/notice-banner";
import { ResortMapTile } from "@/app/components/resort-map-tile";
import { getPoolBounds, TILE_SIZE } from "@/app/lib/resort-map";
import type { Notice } from "@/app/lib/resort-types";
import type { Cabana, MapResponse } from "@/lib/types";

function getTileKey(x: number, y: number) {
  return `${x}:${y}`;
}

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
      <div className="mb-5">
        <p className="ui-text-accent text-xs font-semibold uppercase tracking-[0.35em] opacity-70">
          Journey Resort
        </p>
        <h1 className="ui-text-main pt-3 text-3xl font-semibold">
          Poolside cabana map
        </h1>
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
                  const cabana = cabanasByPosition.get(getTileKey(x, y));

                  return (
                    <ResortMapTile
                      key={getTileKey(x, y)}
                      tile={tile}
                      tiles={mapData.tiles}
                      x={x}
                      y={y}
                      cabana={cabana}
                      selected={
                        cabana ? cabana.id === selectedCabana?.id : false
                      }
                      onCabanaClick={onCabanaClick}
                    />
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
                      backgroundImage: "url('/assets/pool.png')",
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
