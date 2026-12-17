import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_ENV_PATH = path.resolve(__dirname, "../../.env");

const VALID_NODE_ENVS = new Set(["development", "test", "production"]);
const DEFAULT_DB_NAME = "jmm_homes";
const DEFAULT_PORT = 8000;
const DEFAULT_CORS_ORIGIN = "http://localhost:5173";
const DEFAULT_TOKEN_EXPIRY = "1d";

export class ConfigValidationError extends Error {
    constructor(issues) {
        const summary = issues.map((issue) => `- ${issue.key}: ${issue.reason}`).join("\n");
        super(`Invalid backend environment configuration:\n${summary}`);
        this.name = "ConfigValidationError";
        this.issues = issues;
    }
}

export function loadDotenvIfNeeded({ envPath = DEFAULT_ENV_PATH, nodeEnv = process.env.NODE_ENV } = {}) {
    if (nodeEnv === "test") {
        return false;
    }
    if (!fs.existsSync(envPath)) {
        return false;
    }
    dotenv.config({ path: envPath, override: false, quiet: true });
    return true;
}

export function parseCorsOrigins(rawOrigin, fallback = DEFAULT_CORS_ORIGIN) {
    const value = typeof rawOrigin === "string" && rawOrigin.trim().length > 0
        ? rawOrigin.trim()
        : fallback;

    const origins = value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

    if (origins.length === 0) {
        return { valid: false, origins: [], reason: "must contain at least one origin" };
    }

    for (const origin of origins) {
        if (origin === "*") {
            return { valid: false, origins: [], reason: "wildcard '*' is not allowed when credentials are enabled" };
        }
        try {
            const parsed = new URL(origin);
            if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
                return { valid: false, origins: [], reason: "origins must use http:// or https://" };
            }
        } catch {
            return { valid: false, origins: [], reason: "must contain valid http(s) origin URL(s)" };
        }
    }

    return {
        valid: true,
        origins: origins.length === 1 ? origins[0] : origins,
    };
}

function isValidMongoUri(uri) {
    if (typeof uri !== "string") return false;
    const trimmed = uri.trim();
    const match = /^(mongodb(?:\+srv)?:\/\/)([^/?#]+)(\/[^?#]*)?(\?.*)?$/i.exec(trimmed);
    if (!match) return false;
    const authority = match[2];
    const atIndex = authority.lastIndexOf("@");
    const hostPart = atIndex >= 0 ? authority.slice(atIndex + 1) : authority;
    return hostPart.trim().length > 0;
}

function isValidDbName(dbName) {
    if (typeof dbName !== "string" || dbName.trim().length === 0) return false;
    return !/[\s/\\."$*<>:|?]/.test(dbName.trim());
}

export function loadConfig(env = process.env) {
    const issues = [];

    const rawNodeEnv = env.NODE_ENV ? String(env.NODE_ENV).trim() : "development";
    if (!VALID_NODE_ENVS.has(rawNodeEnv)) {
        issues.push({ key: "NODE_ENV", reason: "must be one of development, test, or production" });
    }
    const nodeEnv = VALID_NODE_ENVS.has(rawNodeEnv) ? rawNodeEnv : "development";

    const rawPort = env.PORT !== undefined && String(env.PORT).trim() !== ""
        ? String(env.PORT).trim()
        : String(DEFAULT_PORT);
    const parsedPort = Number(rawPort);
    if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
        issues.push({ key: "PORT", reason: "must be an integer between 1 and 65535" });
    }

    const mongoUri = typeof env.MONGO_URI === "string" ? env.MONGO_URI.trim() : "";
    if (!mongoUri) {
        issues.push({ key: "MONGO_URI", reason: "is required" });
    } else if (!isValidMongoUri(mongoUri)) {
        issues.push({ key: "MONGO_URI", reason: "must be a valid mongodb:// or mongodb+srv:// connection URI" });
    }

    const rawDbName = env.DB_NAME !== undefined ? String(env.DB_NAME).trim() : "";
    if (rawDbName && !isValidDbName(rawDbName)) {
        issues.push({ key: "DB_NAME", reason: "contains invalid database name characters" });
    }

    const accessTokenSecret = typeof env.ACCESS_TOKEN_SECRET === "string" ? env.ACCESS_TOKEN_SECRET.trim() : "";
    if (!accessTokenSecret) {
        issues.push({ key: "ACCESS_TOKEN_SECRET", reason: "is required" });
    }

    const accessTokenExpiry = typeof env.ACCESS_TOKEN_EXPIRY === "string" && env.ACCESS_TOKEN_EXPIRY.trim()
        ? env.ACCESS_TOKEN_EXPIRY.trim()
        : DEFAULT_TOKEN_EXPIRY;

    const adminRegistrationSecret = typeof env.ADMIN_REGISTRATION_SECRET === "string"
        ? env.ADMIN_REGISTRATION_SECRET.trim()
        : "";
    if (!adminRegistrationSecret) {
        issues.push({ key: "ADMIN_REGISTRATION_SECRET", reason: "is required" });
    }

    const cloudinaryCloudName = typeof env.CLOUDINARY_CLOUD_NAME === "string"
        ? env.CLOUDINARY_CLOUD_NAME.trim()
        : "";
    const cloudinaryApiKey = typeof env.CLOUDINARY_API_KEY === "string"
        ? env.CLOUDINARY_API_KEY.trim()
        : "";
    const cloudinaryApiSecret = typeof env.CLOUDINARY_API_SECRET === "string"
        ? env.CLOUDINARY_API_SECRET.trim()
        : "";

    if (nodeEnv !== "test") {
        if (!cloudinaryCloudName) issues.push({ key: "CLOUDINARY_CLOUD_NAME", reason: "is required" });
        if (!cloudinaryApiKey) issues.push({ key: "CLOUDINARY_API_KEY", reason: "is required" });
        if (!cloudinaryApiSecret) issues.push({ key: "CLOUDINARY_API_SECRET", reason: "is required" });
    }

    const rawCors = typeof env.CORS_ORIGIN === "string" ? env.CORS_ORIGIN.trim() : "";
    if (nodeEnv === "production" && !rawCors) {
        issues.push({ key: "CORS_ORIGIN", reason: "is required in production" });
    }
    const corsResult = parseCorsOrigins(rawCors, DEFAULT_CORS_ORIGIN);
    if (!corsResult.valid) {
        issues.push({ key: "CORS_ORIGIN", reason: corsResult.reason });
    }

    if (issues.length > 0) {
        throw new ConfigValidationError(issues);
    }

    return Object.freeze({
        NODE_ENV: nodeEnv,
        PORT: parsedPort,
        MONGO_URI: mongoUri,
        DB_NAME: rawDbName || undefined,
        DEFAULT_DB_NAME,
        ACCESS_TOKEN_SECRET: accessTokenSecret,
        ACCESS_TOKEN_EXPIRY: accessTokenExpiry,
        ADMIN_REGISTRATION_SECRET: adminRegistrationSecret,
        CLOUDINARY_CLOUD_NAME: cloudinaryCloudName,
        CLOUDINARY_API_KEY: cloudinaryApiKey,
        CLOUDINARY_API_SECRET: cloudinaryApiSecret,
        CORS_ORIGIN: corsResult.origins,
    });
}

loadDotenvIfNeeded();

let cachedConfig = null;

export function getConfig() {
    if (process.env.NODE_ENV === "test") {
        return {
            NODE_ENV: "test",
            PORT: Number(process.env.PORT || DEFAULT_PORT),
            MONGO_URI: process.env.MONGO_URI || "",
            DB_NAME: process.env.DB_NAME || undefined,
            DEFAULT_DB_NAME,
            ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET || "",
            ACCESS_TOKEN_EXPIRY: process.env.ACCESS_TOKEN_EXPIRY || DEFAULT_TOKEN_EXPIRY,
            ADMIN_REGISTRATION_SECRET: process.env.ADMIN_REGISTRATION_SECRET || "",
            CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || "",
            CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || "",
            CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || "",
            CORS_ORIGIN: parseCorsOrigins(process.env.CORS_ORIGIN, DEFAULT_CORS_ORIGIN).origins,
        };
    }

    if (!cachedConfig) {
        cachedConfig = loadConfig(process.env);
    }
    return cachedConfig;
}

const config = process.env.NODE_ENV === "test"
    ? new Proxy({}, {
        get(_target, prop) {
            return getConfig()[prop];
        },
    })
    : getConfig();

export default config;
