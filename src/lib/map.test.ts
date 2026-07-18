import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { DataFileError } from "@/lib/data-errors";
import { loadMap } from "@/lib/map";

const tempDirs: string[] = [];

async function createMapFile(contents: string) {
    const dir = await mkdtemp(path.join(tmpdir(), "journey-map-"));
    tempDirs.push(dir);

    const filePath = path.join(dir, "map.ascii");
    await writeFile(filePath, contents, "utf8");
    process.env.JOURNEY_MAP_PATH = filePath;

    return filePath;
}

afterEach(async () => {
    delete process.env.JOURNEY_MAP_PATH;

    await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

describe("loadMap", () => {
    it("parses the map and extracts cabana positions", async () => {
        await createMapFile("W.\n#W\n");

        await expect(loadMap()).resolves.toEqual({
            rows: [
                ["W", "."],
                ["#", "W"],
            ],
            cabanas: [
                { id: 1, x: 0, y: 0 },
                { id: 2, x: 1, y: 1 },
            ],
        });
    });

    it("rejects non-rectangular maps", async () => {
        await createMapFile("WW\nW\n");

        await expect(loadMap()).rejects.toEqual(
            new DataFileError("Map file rows must all have the same length"),
        );
    });

    it("rejects unsupported tile symbols", async () => {
        await createMapFile("WX\n");

        await expect(loadMap()).rejects.toEqual(
            new DataFileError('Map file contains unsupported tile "X" on row 1'),
        );
    });

    it("rejects an empty map", async () => {
        await createMapFile("");

        await expect(loadMap()).rejects.toEqual(
            new DataFileError("Map file must not be empty"),
        );
    });

    it("reports a missing map file", async () => {
        process.env.JOURNEY_MAP_PATH = path.join(
            tmpdir(),
            "journey-missing-map.ascii",
        );

        await expect(loadMap()).rejects.toThrow("Could not read map file");
    });
});
