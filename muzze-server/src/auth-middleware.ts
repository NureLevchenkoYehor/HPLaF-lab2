import createHttpError from "http-errors";
import { Middleware } from "express-zod-api";
import jwt, { type JwtPayload } from "jsonwebtoken";

export const buildAuthMiddleware = (jwtSecret: string) => new Middleware({
  security: {
    type: "header",
    name: "authorization",
  },
  handler: async ({ request, logger }) => {
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw createHttpError(401, "Missing or invalid authorization header");
    }

    try {
      
      const token = authHeader.split(" ")[1];
      if (!token) throw new Error("Invalid token structure");

      const payload = jwt.verify(token, jwtSecret) as JwtPayload;

      return {
        user: {
          id: payload.sub as string,
        }
      };
    } catch (err) {
      logger.error("JWT Verification failed", err);
      throw createHttpError(401, "Invalid or expired token");
    }
  },
});