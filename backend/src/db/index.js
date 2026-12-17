import mongoose from "mongoose";
import { getConfig } from "../config/index.js";

const DEFAULT_DB_NAME = "jmm_homes";
const READY_STATE_LABELS = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
};

let listenersAttached = false;

export function resolveMongoConnection(mongoUri, explicitDbName) {
    if (typeof mongoUri !== "string" || mongoUri.trim().length === 0) {
        throw new Error("MONGO_URI is required to resolve database connection.");
    }

    const trimmedUri = mongoUri.trim();
    const match = /^(mongodb(?:\+srv)?:\/\/)([^/?#]+)(\/[^?#]*)?(\?.*)?$/i.exec(trimmedUri);
    if (!match) {
        throw new Error("MONGO_URI format is invalid. Expected mongodb:// or mongodb+srv:// URI.");
    }

    const [, protocol, authority, rawPath = "", rawQuery = ""] = match;
    const atIndex = authority.lastIndexOf("@");
    const hostPart = atIndex >= 0 ? authority.slice(atIndex + 1) : authority;
    if (!hostPart.trim()) {
        throw new Error("MONGO_URI is missing a database host.");
    }

    const uriDbName = rawPath.length > 1 ? decodeURIComponent(rawPath.slice(1)).trim() : "";
    const cleanExplicitDb = typeof explicitDbName === "string" ? explicitDbName.trim() : "";
    const effectiveDbName = cleanExplicitDb || uriDbName || DEFAULT_DB_NAME;

    return {
        uri: `${protocol}${authority}/${rawQuery}`,
        dbName: effectiveDbName,
    };
}

export function classifyMongoError(error) {
    const message = error?.message || "";
    const code = error?.code || "";
    const name = error?.name || "";

    if (code === "ENOTFOUND" || message.includes("querySrv ENOTFOUND") || message.includes("queryTxt ENOTFOUND")) {
        return {
            category: "dns",
            message: "Database DNS lookup failed. Verify the Atlas cluster hostname and network DNS resolution.",
        };
    }

    if (code === 18 || code === 8000 || /Authentication failed|bad auth/i.test(message)) {
        return {
            category: "auth",
            message: "Database authentication failed. Verify the configured MongoDB username and password.",
        };
    }

    if (name === "MongoParseError" || /Invalid scheme|MONGO_URI/i.test(message)) {
        return {
            category: "uri",
            message: "Database URI is malformed. Verify MONGO_URI syntax.",
        };
    }

    if (
        name === "MongoServerSelectionError" ||
        name === "MongoNetworkTimeoutError" ||
        /ETIMEDOUT|ECONNREFUSED|timed out/i.test(message)
    ) {
        return {
            category: "network",
            message: "Could not reach MongoDB server. Verify Atlas IP access list, cluster status, or local MongoDB service.",
        };
    }

    return {
        category: "unknown",
        message: "MongoDB connection failed due to an unexpected error.",
    };
}

function attachConnectionListeners() {
    if (listenersAttached) return;
    listenersAttached = true;

    mongoose.connection.on("error", (err) => {
        const classified = classifyMongoError(err);
        console.error(`[db] MongoDB runtime error (${classified.category}): ${classified.message}`);
    });

    mongoose.connection.on("disconnected", () => {
        if (process.env.NODE_ENV !== "test") {
            console.warn("[db] MongoDB connection disconnected.");
        }
    });
}

export function getDatabaseState() {
    const state = mongoose.connection.readyState;
    return {
        readyState: state,
        status: READY_STATE_LABELS[state] || "unknown",
        isConnected: state === 1,
    };
}

export async function connectDB({ mongoUri, dbName, serverSelectionTimeoutMS = 10000 } = {}) {
    const cfg = getConfig();
    const targetUri = mongoUri ?? cfg.MONGO_URI;
    const targetDbName = dbName ?? cfg.DB_NAME;

    const resolved = resolveMongoConnection(targetUri, targetDbName);
    attachConnectionListeners();

    const conn = await mongoose.connect(resolved.uri, {
        dbName: resolved.dbName,
        serverSelectionTimeoutMS,
    });

    if (process.env.NODE_ENV !== "test") {
        console.log(`[db] MongoDB connected (database: ${resolved.dbName}).`);
    }

    return conn;
}

export async function disconnectDB() {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }
}

export default connectDB;
