import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "src"),
        },
    },
    test: {
        environmentMatchGlobs: [
            ["src/**/*.test.tsx", "jsdom"],
            ["src/**/*.test.ts", "node"],
        ],
        setupFiles: ["./src/test/setup.ts"],
        clearMocks: true,
        restoreMocks: true,
    },
});
