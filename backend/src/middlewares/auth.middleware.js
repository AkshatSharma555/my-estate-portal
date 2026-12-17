// src/middlewares/auth.middleware.js
import { Admin } from "../models/admin.model.js";
import jwt from "jsonwebtoken";
import { getConfig } from "../config/index.js";

export const verifyJWT = async (req, res, next) => {
    try {
        const token = req.header("Authorization")?.replace("Bearer ", "");

        if (!token) {
            return res.status(401).json({ message: "Unauthorized request" });
        }

        const secret = getConfig().ACCESS_TOKEN_SECRET || process.env.ACCESS_TOKEN_SECRET;
        const decodedToken = jwt.verify(token, secret);

        const admin = await Admin.findById(decodedToken?._id).select("-password");

        if (!admin) {
            return res.status(401).json({ message: "Invalid Access Token" });
        }

        req.admin = admin;
        next();
    } catch (error) {
        return res.status(401).json({ message: error?.message || "Invalid access token" });
    }
};