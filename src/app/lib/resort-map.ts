import type { Tile } from "@/lib/types";

export const TILE_SIZE = 56;

export const tileBackgrounds: Record<".", string> = {
    ".": "url('/assets/parchmentBasic.png')",
};

function hasPath(tiles: Tile[][], x: number, y: number): boolean {
    return tiles[y]?.[x] === "#";
}

export function getPathSprite(
    tiles: Tile[][],
    x: number,
    y: number,
): {
    image: string;
    rotation: number;
} {
    const up = hasPath(tiles, x, y - 1);
    const right = hasPath(tiles, x + 1, y);
    const down = hasPath(tiles, x, y + 1);
    const left = hasPath(tiles, x - 1, y);
    const count = [up, right, down, left].filter(Boolean).length;

    if (count === 4) {
        return { image: "/assets/arrowCrossing.png", rotation: 0 };
    }

    if (count === 3) {
        if (!up) {
            return { image: "/assets/arrowSplit.png", rotation: 90 };
        }

        if (!right) {
            return { image: "/assets/arrowSplit.png", rotation: 0 };
        }

        if (!down) {
            return { image: "/assets/arrowSplit.png", rotation: 270 };
        }

        return { image: "/assets/arrowSplit.png", rotation: 0 };
    }

    if (count === 2) {
        if (up && down) {
            return { image: "/assets/arrowStraight.png", rotation: 0 };
        }

        if (left && right) {
            return { image: "/assets/arrowStraight.png", rotation: 90 };
        }

        if (up && right) {
            return { image: "/assets/arrowCornerSquare.png", rotation: 0 };
        }

        if (right && down) {
            return { image: "/assets/arrowCornerSquare.png", rotation: 90 };
        }

        if (down && left) {
            return { image: "/assets/arrowCornerSquare.png", rotation: 180 };
        }

        return { image: "/assets/arrowCornerSquare.png", rotation: 270 };
    }

    if (count === 1) {
        if (up) {
            return { image: "/assets/arrowEnd.png", rotation: 180 };
        }

        if (right) {
            return { image: "/assets/arrowEnd.png", rotation: 270 };
        }

        if (down) {
            return { image: "/assets/arrowEnd.png", rotation: 0 };
        }

        return { image: "/assets/arrowEnd.png", rotation: 90 };
    }

    return { image: "/assets/arrowEnd.png", rotation: 0 };
}

export function getPoolBounds(tiles: Tile[][]) {
    let minX = Number.POSITIVE_INFINITY;
    let minY = Number.POSITIVE_INFINITY;
    let maxX = Number.NEGATIVE_INFINITY;
    let maxY = Number.NEGATIVE_INFINITY;

    for (let y = 0; y < tiles.length; y++) {
        for (let x = 0; x < tiles[y].length; x++) {
            if (tiles[y][x] !== "p") {
                continue;
            }

            minX = Math.min(minX, x);
            minY = Math.min(minY, y);
            maxX = Math.max(maxX, x);
            maxY = Math.max(maxY, y);
        }
    }

    if (!Number.isFinite(minX)) {
        return null;
    }

    return {
        left: minX * TILE_SIZE,
        top: minY * TILE_SIZE,
        width: (maxX - minX + 1) * TILE_SIZE,
        height: (maxY - minY + 1) * TILE_SIZE,
    };
}
