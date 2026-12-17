import { loadConfig, ConfigValidationError } from "./config/index.js";
import { connectDB, disconnectDB, classifyMongoError } from "./db/index.js";
import { createApp } from "./app.js";

let server = null;
let isShuttingDown = false;

async function shutdown(signal) {
    if (isShuttingDown) return;
    isShuttingDown = true;
    console.log(`[server] Received ${signal}. Shutting down gracefully...`);

    try {
        if (server) {
            await new Promise((resolve, reject) => {
                server.close((err) => (err ? reject(err) : resolve()));
            });
        }
        await disconnectDB();
        console.log("[server] Shutdown complete.");
        process.exit(0);
    } catch (error) {
        console.error("[server] Error during shutdown:", error?.message || error);
        process.exit(1);
    }
}

async function startServer() {
    let config;
    try {
        config = loadConfig(process.env);
    } catch (error) {
        if (error instanceof ConfigValidationError) {
            console.error(error.message);
        } else {
            console.error("[config] Failed to load environment configuration.");
        }
        process.exit(1);
    }

    try {
        await connectDB({
            mongoUri: config.MONGO_URI,
            dbName: config.DB_NAME,
        });
    } catch (error) {
        const classified = classifyMongoError(error);
        console.error(`[db] Startup connection failed (${classified.category}): ${classified.message}`);
        process.exit(1);
    }

    const app = createApp({ corsOrigin: config.CORS_ORIGIN });

    server = app.listen(config.PORT, () => {
        console.log(`[server] Running on port ${config.PORT} (${config.NODE_ENV})`);
    });

    server.on("error", async (error) => {
        console.error("[server] HTTP server error:", error?.message || error);
        await disconnectDB().catch(() => {});
        process.exit(1);
    });

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
}

startServer();
