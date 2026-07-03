import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Position, Tile } from "./types";

// Read the ASCII map from the project root so server code can reuse it.
async function readMapFile(): Promise<string> {
    const filePath = path.join(process.cwd(), "map.ascii");
    return readFile(filePath, "utf8");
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
    const rows = data
        .trimEnd()
        .split("\n")
        .map((row) => row.split("") as Tile[]);
    const cabanas = findCabanas(rows);
    return { rows, cabanas };
}
