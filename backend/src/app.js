import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { getConfig, parseCorsOrigins } from "./config/index.js";
import { getDatabaseState } from "./db/index.js";
import projectRouter from "./routes/project.routes.js";
import adminRouter from "./routes/admin.routes.js";
import inquiryRouter from "./routes/inquiry.routes.js";

export function createApp(options = {}) {
    const app = express();
    const cfg = getConfig();
    const corsOrigin = options.corsOrigin !== undefined
        ? options.corsOrigin
        : parseCorsOrigins(process.env.CORS_ORIGIN, typeof cfg.CORS_ORIGIN === "string" ? cfg.CORS_ORIGIN : "http://localhost:5173").origins;

    app.use(cors({
        origin: corsOrigin,
        credentials: true,
    }));

    app.use(express.json({ limit: "16kb" }));
    app.use(express.urlencoded({ extended: true, limit: "16kb" }));
    app.use(express.static("public"));

    app.get("/api/v1/health", (_req, res) => {
        return res.status(200).json({
            status: "ok",
            service: "estate-portal-api",
            timestamp: new Date().toISOString(),
        });
    });

    app.get("/api/v1/health/ready", async (_req, res) => {
        const dbState = getDatabaseState();
        if (!dbState.isConnected || !mongoose.connection.db) {
            return res.status(503).json({
                status: "not_ready",
                database: dbState.status,
            });
        }

        try {
            await mongoose.connection.db.admin().ping();
            return res.status(200).json({
                status: "ready",
                database: "connected",
            });
        } catch {
            return res.status(503).json({
                status: "not_ready",
                database: "unreachable",
            });
        }
    });

    app.use("/api/v1/projects", projectRouter);
    app.use("/api/v1/admins", adminRouter);
    app.use("/api/v1/inquiries", inquiryRouter);

    return app;
}

const app = createApp();

export { app };
