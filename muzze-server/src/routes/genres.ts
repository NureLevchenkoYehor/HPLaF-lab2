import { type Routing } from "express-zod-api";
import { z } from "zod";
import { protectedFactory } from "../endpoints-factory.js";
import { GenreSchema } from "../schemas.js";

const getGenres = protectedFactory.build({
  method: 'get',
  input: z.object({}),
  output: z.object({
    items: z.array(GenreSchema)
  }),
  handler: async ({ ctx: { db } }) => {
    const genres = await db.genre.findMany({
      orderBy: { name: 'asc' }
    });
    return { items: genres };
  }
});

const genresRouting: Routing = {
  'get /': getGenres,
};

export default genresRouting;