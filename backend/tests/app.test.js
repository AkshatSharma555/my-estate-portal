import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";

vi.mock("../src/utils/cloudinary.js", () => ({
    uploadOnCloudinary: vi.fn().mockResolvedValue(null),
}));

import { createApp } from "../src/app.js";
import { connectDB, disconnectDB, getDatabaseState } from "../src/db/index.js";
import { Project } from "../src/models/project.model.js";

describe("Backend App & Health Endpoints (Disconnected)", () => {
    it("creates Express app without auto-connecting to MongoDB", () => {
        const app = createApp({ corsOrigin: "http://localhost:5173" });
        expect(app).toBeDefined();
        expect(getDatabaseState().isConnected).toBe(false);
    });

    it("GET /api/v1/health returns liveness status without leaking secrets", async () => {
        const app = createApp();
        const res = await request(app).get("/api/v1/health");
        expect(res.status).toBe(200);
        expect(res.body.status).toBe("ok");
        expect(res.body.service).toBe("estate-portal-api");
        expect(res.body.timestamp).toBeTruthy();
        expect(JSON.stringify(res.body)).not.toContain("MONGO_URI");
        expect(JSON.stringify(res.body)).not.toContain("ACCESS_TOKEN_SECRET");
    });

    it("GET /api/v1/health/ready returns 503 when database is disconnected", async () => {
        await disconnectDB();
        const app = createApp();
        const res = await request(app).get("/api/v1/health/ready");
        expect(res.status).toBe(503);
        expect(res.body).toEqual({
            status: "not_ready",
            database: "disconnected",
        });
    });
});

describe("Backend API & Isolated MongoDB Integration", () => {
    let mongoServer;
    let app;

    beforeAll(async () => {
        process.env.ACCESS_TOKEN_SECRET = "integration-test-jwt-secret";
        process.env.ADMIN_REGISTRATION_SECRET = "integration-test-reg-secret";

        mongoServer = await MongoMemoryServer.create({
            binary: {
                version: process.env.MONGOMS_VERSION || "7.0.14",
            },
        });
        await connectDB({
            mongoUri: mongoServer.getUri(),
            dbName: "akshat_estates_test",
        });
        app = createApp({ corsOrigin: "http://localhost:5173" });
    });

    afterAll(async () => {
        await disconnectDB();
        if (mongoServer) {
            await mongoServer.stop();
        }
    });

    beforeEach(async () => {
        await Project.deleteMany({});
    });

    it("connects cleanly and reports ready on GET /api/v1/health/ready", async () => {
        expect(getDatabaseState().isConnected).toBe(true);
        const res = await request(app).get("/api/v1/health/ready");
        expect(res.status).toBe(200);
        expect(res.body).toEqual({
            status: "ready",
            database: "connected",
        });
    });

    it("GET /api/v1/projects/all returns empty list when collection is empty", async () => {
        const res = await request(app).get("/api/v1/projects/all");
        expect(res.status).toBe(200);
        expect(res.body).toEqual({
            count: 0,
            data: [],
        });
    });

    it("GET /api/v1/projects/all and /:projectId return seeded projects", async () => {
        const created = await Project.create({
            name: "Concept Villa One",
            description: "Architectural concept showcase",
            location: "Mumbai",
            category: "Residential",
            status: "Upcoming",
            coverImage: "https://example.com/concept-cover.jpg",
            images: ["https://example.com/concept-1.jpg"],
            timeline: "Concept Phase",
        });

        const listRes = await request(app).get("/api/v1/projects/all");
        expect(listRes.status).toBe(200);
        expect(listRes.body.count).toBe(1);
        expect(listRes.body.data[0].name).toBe("Concept Villa One");

        const detailRes = await request(app).get(`/api/v1/projects/${created._id}`);
        expect(detailRes.status).toBe(200);
        expect(detailRes.body.data._id).toBe(String(created._id));
        expect(detailRes.body.data.location).toBe("Mumbai");
    });

    it("rejects unauthenticated requests to protected endpoints with 401", async () => {
        const responses = await Promise.all([
            request(app).post("/api/v1/projects/create"),
            request(app).delete("/api/v1/projects/507f1f77bcf86cd799439011"),
            request(app).get("/api/v1/inquiries/all"),
            request(app).delete("/api/v1/inquiries/507f1f77bcf86cd799439011"),
            request(app).post("/api/v1/admins/change-password").send({
                oldPassword: "a",
                newPassword: "b",
            }),
        ]);

        for (const res of responses) {
            expect(res.status).toBe(401);
        }
    });
});
