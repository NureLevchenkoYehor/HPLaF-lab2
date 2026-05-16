import * as argon2 from "argon2";
import { type Routing } from "express-zod-api";
import { z, string } from "zod";
import { publicFactory } from "../endpoints-factory.js";
import createHttpError from "http-errors";
import { generateToken } from "../lib/jwt.js";
import { CredentialsSchema } from "../schemas.js";

const register = publicFactory.build({
  method: 'post',
  input: CredentialsSchema,
  output: z.object({
    token: string()
  }),
  handler: async ({ input: { login, password }, ctx: { db }, logger }) => {
    const existingUser = await db.user.findUnique({ where: { login } });
    if (existingUser) {
      throw createHttpError(409, "User already exists");
    }

    const passwordHash = await argon2.hash(password);

    const newUser = await db.user.create({
      data: {
        login,
        passwordHash
      }
    });

    const token = generateToken({ sub: newUser.id });

    logger.debug(token);

    return { token };
  },
});

const login = publicFactory.build({
  method: 'post',
  input: CredentialsSchema,
  output: z.object({
    token: string()
  }),
  handler: async ({ input: { login, password }, ctx: { db } }) => {
    const user = await db.user.findUnique({ where: { login } });
    if (!user) {
      throw createHttpError(401, "Invalid login or password");
    }

    const isPasswordValid = await argon2.verify(user.passwordHash, password);

    if (!isPasswordValid) {
      throw createHttpError(401, "Invalid login or password");
    }

    const token = generateToken({ sub: user.id });

    return { token };
  },
});

const authRouting: Routing = {
  register,
  login
};

export default authRouting;