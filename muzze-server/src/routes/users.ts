import { type Routing } from "express-zod-api";
import { z } from "zod";
import { protectedFactory } from "../endpoints-factory.js";
import createHttpError from "http-errors";
import { UserSchema } from "../schemas.js";

const me = protectedFactory.build({
  method: 'get',
  input: z.object({}),
  output: UserSchema,
  handler: async ({ ctx: { db, user } }) => {

    const existingUser = await db.user.findUnique({
      where: { id: user.id },
      omit: {
        passwordHash: true
      }
    });
    if (!existingUser) {
      throw createHttpError(404, "User not found");
    }

    return existingUser;
  },
});

const usersRouting: Routing = {
  me
};

export default usersRouting;