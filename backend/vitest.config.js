import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        environment: "node",
        testTimeout: 30000,
        hookTimeout: 120000,
        env: {
            NODE_ENV: "test",
            MONGOMS_VERSION: "7.0.14",
        },
    },
});
