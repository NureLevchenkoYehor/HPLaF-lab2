import { defaultEndpointsFactory } from "express-zod-api";
import { buildAuthMiddleware } from "./auth-middleware.js";
import { buildDbMiddleware } from "./db-middleware.js";

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error("JWT_SECRET is missing");

export const publicFactory = defaultEndpointsFactory.addMiddleware(buildDbMiddleware());

export const protectedFactory = publicFactory.addMiddleware(buildAuthMiddleware(JWT_SECRET));