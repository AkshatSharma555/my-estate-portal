import { describe, it, expect } from "vitest";
import { loadConfig, ConfigValidationError, parseCorsOrigins } from "../src/config/index.js";
import { resolveMongoConnection, classifyMongoError } from "../src/db/index.js";

const validBaseEnv = {
    NODE_ENV: "development",
    PORT: "8000",
    MONGO_URI: "mongodb+srv://user:supersecret@cluster.example.mongodb.net/?retryWrites=true&w=majority",
    DB_NAME: "jmm_homes",
    ACCESS_TOKEN_SECRET: "test-jwt-secret-value",
    ACCESS_TOKEN_EXPIRY: "1d",
    ADMIN_REGISTRATION_SECRET: "test-reg-secret-value",
    CLOUDINARY_CLOUD_NAME: "demo-cloud",
    CLOUDINARY_API_KEY: "demo-key",
    CLOUDINARY_API_SECRET: "demo-secret",
    CORS_ORIGIN: "http://localhost:5173",
};

describe("Backend Environment Configuration", () => {
    it("loads and freezes a valid configuration", () => {
        const cfg = loadConfig(validBaseEnv);
        expect(cfg.NODE_ENV).toBe("development");
        expect(cfg.PORT).toBe(8000);
        expect(cfg.DB_NAME).toBe("jmm_homes");
        expect(cfg.CORS_ORIGIN).toBe("http://localhost:5173");
        expect(Object.isFrozen(cfg)).toBe(true);
    });

    it("throws ConfigValidationError listing missing required variable names without leaking secrets", () => {
        expect(() => loadConfig({ NODE_ENV: "production" })).toThrow(ConfigValidationError);

        try {
            loadConfig({
                NODE_ENV: "production",
                ACCESS_TOKEN_SECRET: "do-not-leak-this-secret",
            });
        } catch (error) {
            expect(error).toBeInstanceOf(ConfigValidationError);
            expect(error.message).toContain("MONGO_URI");
            expect(error.message).toContain("ADMIN_REGISTRATION_SECRET");
            expect(error.message).toContain("CLOUDINARY_CLOUD_NAME");
            expect(error.message).toContain("CORS_ORIGIN");
            expect(error.message).not.toContain("do-not-leak-this-secret");
        }
    });

    it("rejects invalid PORT, NODE_ENV, MONGO_URI, DB_NAME, and wildcard CORS_ORIGIN", () => {
        try {
            loadConfig({
                ...validBaseEnv,
                NODE_ENV: "staging",
                PORT: "99999",
                MONGO_URI: "http://not-mongo.example.com",
                DB_NAME: "bad/db name",
                CORS_ORIGIN: "*",
            });
            expect.unreachable("Expected ConfigValidationError");
        } catch (error) {
            expect(error).toBeInstanceOf(ConfigValidationError);
            const keys = error.issues.map((i) => i.key);
            expect(keys).toEqual(
                expect.arrayContaining(["NODE_ENV", "PORT", "MONGO_URI", "DB_NAME", "CORS_ORIGIN"])
            );
        }
    });

    it("supports multiple comma-separated CORS origins", () => {
        const result = parseCorsOrigins("http://localhost:5173, https://akshat-estates.example.com");
        expect(result.valid).toBe(true);
        expect(result.origins).toEqual([
            "http://localhost:5173",
            "https://akshat-estates.example.com",
        ]);
    });
});

describe("MongoDB URI Resolution & Error Classification", () => {
    it("defaults DB_NAME to jmm_homes when URI has no database path", () => {
        const resolved = resolveMongoConnection("mongodb+srv://u:p@cluster.mongodb.net");
        expect(resolved.uri).toBe("mongodb+srv://u:p@cluster.mongodb.net/");
        expect(resolved.dbName).toBe("jmm_homes");
    });

    it("preserves query parameters when setting DB_NAME", () => {
        const resolved = resolveMongoConnection(
            "mongodb+srv://u:p@cluster.mongodb.net/legacy_db?retryWrites=true&w=majority",
            "akshat_estates"
        );
        expect(resolved.uri).toBe("mongodb+srv://u:p@cluster.mongodb.net/?retryWrites=true&w=majority");
        expect(resolved.dbName).toBe("akshat_estates");
    });

    it("preserves URI database name when explicit DB_NAME is omitted", () => {
        const resolved = resolveMongoConnection("mongodb://127.0.0.1:27017/custom_dev?directConnection=true");
        expect(resolved.uri).toBe("mongodb://127.0.0.1:27017/?directConnection=true");
        expect(resolved.dbName).toBe("custom_dev");
    });

    it("classifies DNS, authentication, network, and malformed URI errors cleanly", () => {
        expect(classifyMongoError({ code: "ENOTFOUND", message: "querySrv ENOTFOUND _mongodb._tcp.x" }).category).toBe("dns");
        expect(classifyMongoError({ code: 8000, message: "bad auth : Authentication failed" }).category).toBe("auth");
        expect(classifyMongoError({ name: "MongoServerSelectionError", message: "timed out" }).category).toBe("network");
        expect(classifyMongoError({ name: "MongoParseError", message: "Invalid scheme" }).category).toBe("uri");
    });
});
