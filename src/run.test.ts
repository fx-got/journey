import { chmod, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { afterEach, describe, expect, it } from "vitest";

const projectRoot = path.resolve(import.meta.dirname, "..");
const runScript = path.join(projectRoot, "run.sh");
const tempDirs: string[] = [];
const systemPath = "/usr/bin:/bin";

async function createFakeBun(options: { failBuild?: boolean } = {}) {
    const dir = await mkdtemp(path.join(tmpdir(), "journey fake bun "));
    tempDirs.push(dir);
    const bunPath = path.join(dir, "bun");
    const logPath = path.join(dir, "commands.log");
    const buildExit = options.failBuild ? "exit 42" : "exit 0";

    await writeFile(
        bunPath,
        `#!/bin/bash
printf '%s\\n' "$*" >> "$BUN_TEST_LOG"
if [[ "$1 $2" == "run build" ]]; then
  ${buildExit}
fi
if [[ "$1 $2" == "run start" ]]; then
  printf 'map=%s\\nbookings=%s\\n' "$JOURNEY_MAP_PATH" "$JOURNEY_BOOKINGS_PATH" >> "$BUN_TEST_LOG"
fi
exit 0
`,
        "utf8",
    );
    await chmod(bunPath, 0o755);

    return { dir, logPath };
}

function run(args: string[], env: NodeJS.ProcessEnv) {
    return spawnSync("/bin/bash", [runScript, ...args], {
        cwd: tmpdir(),
        encoding: "utf8",
        env,
    });
}

afterEach(async () => {
    await Promise.all(
        tempDirs.splice(0).map((dir) =>
            rm(dir, { recursive: true, force: true }),
        ),
    );
});

describe("run.sh", () => {
    it("fails clearly when Bun is missing", () => {
        const result = run([], { PATH: systemPath });

        expect(result.status).toBe(1);
        expect(result.stderr).toContain("Bun is required");
    });

    it("rejects unknown arguments", async () => {
        const fake = await createFakeBun();
        const result = run(["--unknown"], {
            PATH: `${fake.dir}:${systemPath}`,
            BUN_TEST_LOG: fake.logPath,
        });

        expect(result.status).toBe(1);
        expect(result.stderr).toContain("Unknown argument: --unknown");
    });

    it("rejects options without values", async () => {
        const fake = await createFakeBun();
        const result = run(["--map", "--bookings", "bookings.json"], {
            PATH: `${fake.dir}:${systemPath}`,
            BUN_TEST_LOG: fake.logPath,
        });

        expect(result.status).toBe(1);
        expect(result.stderr).toContain("Missing value for --map");
    });

    it("rejects missing data files before installing dependencies", async () => {
        const fake = await createFakeBun();
        const result = run(["--map", "missing.ascii"], {
            PATH: `${fake.dir}:${systemPath}`,
            BUN_TEST_LOG: fake.logPath,
        });

        expect(result.status).toBe(1);
        expect(result.stderr).toContain("Map file does not exist");
        await expect(readFile(fake.logPath, "utf8")).rejects.toThrow();
    });

    it("supports relative, absolute, and space-containing paths", async () => {
        const fake = await createFakeBun();
        const dataDir = await mkdtemp(path.join(tmpdir(), "journey data "));
        tempDirs.push(dataDir);
        const bookingsPath = path.join(dataDir, "guest bookings.json");
        await writeFile(bookingsPath, "[]", "utf8");

        const result = run(
            ["--map", "map.ascii", "--bookings", bookingsPath],
            {
                PATH: `${fake.dir}:${systemPath}`,
                BUN_TEST_LOG: fake.logPath,
            },
        );

        expect(result.status).toBe(0);
        await expect(readFile(fake.logPath, "utf8")).resolves.toBe(
            `install --frozen-lockfile\nrun build\nrun start\nmap=${path.join(projectRoot, "map.ascii")}\nbookings=${bookingsPath}\n`,
        );
    });

    it("does not start the server after a failed build", async () => {
        const fake = await createFakeBun({ failBuild: true });
        const result = run([], {
            PATH: `${fake.dir}:${systemPath}`,
            BUN_TEST_LOG: fake.logPath,
        });

        expect(result.status).toBe(1);
        expect(result.stderr).toContain("Production build failed");
        await expect(readFile(fake.logPath, "utf8")).resolves.toBe(
            "install --frozen-lockfile\nrun build\n",
        );
    });
});
