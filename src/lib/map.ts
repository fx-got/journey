import { readFile } from "node:fs/promises";
import { DataFileError } from "./data-errors";
import { getDataPaths } from "./data-paths";
import type { Position, Tile } from "./types";

const MAP_TILES = new Set<Tile>(["W", "p", "#", "c", "."]);

function isTile(value: string): value is Tile {
    return MAP_TILES.has(value as Tile);
}

// Read the ASCII map from the project root so server code can reuse it.
async function readMapFile(): Promise<string> {
    const { mapPath } = getDataPaths();

    try {
        return await readFile(mapPath, "utf8");
    } catch {
        throw new DataFileError(`Could not read map file at ${mapPath}`);
    }
}

function parseMap(data: string): Tile[][] {
    const rows = data.trimEnd().split("\n");

    if (rows.length === 0 || (rows.length === 1 && rows[0] === "")) {
        throw new DataFileError("Map file must not be empty");
    }

    const expectedWidth = rows[0].length;

    if (expectedWidth === 0) {
        throw new DataFileError("Map file must contain at least one tile per row");
    }

    return rows.map((row, rowIndex) => {
        // The renderer assumes a rectangular grid made only of known tile symbols.
        if (row.length !== expectedWidth) {
            throw new DataFileError("Map file rows must all have the same length");
        }

        return row.split("").map((cell) => {
            if (!isTile(cell)) {
                throw new DataFileError(
                    `Map file contains unsupported tile \"${cell}\" on row ${rowIndex + 1}`,
                );
            }

            return cell;
        });
    });
}

// Convert map cells into coordinate objects for every cabin tile.
function findCabanas(rows: Tile[][]): Position[] {
    const cabanas: Position[] = [];
    let id = 1;
    for (let y = 0; y < rows.length; y++) {
        for (let x = 0; x < rows[y].length; x++) {
            if (rows[y][x] === "W") {
                cabanas.push({ id, x, y });
                id++;
            }
        }
    }
    return cabanas;
}

// Memory uses one loader so it does not need to know file details.
export async function loadMap(): Promise<{
    rows: Tile[][];
    cabanas: Position[];
}> {
    const data = await readMapFile();
    const rows = parseMap(data);
    const cabanas = findCabanas(rows);
    return { rows, cabanas };
}
