import type { CSSProperties } from "react";

import { getPathSprite, TILE_SIZE } from "@/app/lib/resort-map";
import type { Cabana, Tile } from "@/lib/types";

type ResortMapTileProps = {
  tile: Tile;
  tiles: Tile[][];
  x: number;
  y: number;
  cabana?: Cabana;
  selected: boolean;
  onCabanaClick: (cabana: Cabana) => void;
};

function getBackgroundImage(tile: Tile, pathImage?: string) {
  if (tile === "p") {
    return "url('/assets/textureWater.png')";
  }

  if (tile === "#") {
    return `url('${pathImage ?? "/assets/arrowEnd.png"}')`;
  }

  return "url('/assets/parchmentBasic.png')";
}

export function ResortMapTile({
  tile,
  tiles,
  x,
  y,
  cabana,
  selected,
  onCabanaClick,
}: ResortMapTileProps) {
  const pathSprite = tile === "#" ? getPathSprite(tiles, x, y) : null;
  const bookedOverlay = cabana && !cabana.available ? "#d6909d42" : null;
  const className = `relative appearance-none overflow-hidden p-0 text-left ${
    cabana
      ? "cursor-pointer transition hover:z-10 hover:scale-[1.03]"
      : "cursor-default"
  } ${selected ? "z-10 ui-ring-accent" : ""}`;
  const style: CSSProperties = {
    width: TILE_SIZE,
    height: TILE_SIZE,
    border: 0,
    backgroundImage: getBackgroundImage(tile, pathSprite?.image),
    backgroundSize: tile === "." ? "260px 260px" : "cover",
    backgroundPosition: "center",
    transform:
      tile === "#" ? `rotate(${pathSprite?.rotation ?? 0}deg)` : undefined,
  };
  const content = (
    <>
      {bookedOverlay ? (
        <div
          className="absolute inset-0"
          style={{ backgroundColor: bookedOverlay }}
        />
      ) : null}

      {tile === "c" ? (
        <div
          className="absolute inset-0 m-auto h-12 w-12 p-1 shadow-lg"
          style={{ backgroundColor: "#f6efe4cc", borderRadius: 9999 }}
        >
          <div
            className="h-10 w-10 bg-contain bg-center bg-no-repeat"
            style={{ backgroundImage: "url('/assets/houseChimney.png')" }}
          />
        </div>
      ) : null}

      {cabana ? (
        <>
          <div
            className="absolute inset-0 m-auto h-11 w-11 bg-contain bg-center bg-no-repeat drop-shadow-[0_8px_12px_#00000059]"
            style={{
              backgroundImage: "url('/assets/cabana.png')",
              filter: cabana.available
                ? undefined
                : "grayscale(0.25) brightness(0.78)",
            }}
          />
          <div
            className={`absolute left-1 top-1 rounded-full px-1 py-0.5 text-[8px] font-semibold uppercase tracking-[0.08em] ${
              cabana.available ? "ui-badge-open" : "ui-badge-booked"
            }`}
          >
            {cabana.available ? "Open" : "Booked"}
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
      <div aria-hidden="true" className={className} style={style}>
        {content}
      </div>
    );
  }

  return (
    <button
      type="button"
      aria-label={`Cabana #${cabana.id} ${cabana.available ? "available" : "booked"}`}
      onClick={() => onCabanaClick(cabana)}
      className={className}
      style={style}
    >
      {content}
    </button>
  );
}
