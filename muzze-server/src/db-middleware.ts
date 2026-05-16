import z from "zod";
import { Middleware } from "express-zod-api";
import { prisma, type Database } from "./db.js";

export const buildDbMiddleware = () => new Middleware({
  input: z.object({}),
  handler: async (): Promise<{ db: Database }> => {
    return { db: prisma };
  },
});