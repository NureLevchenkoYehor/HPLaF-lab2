import { type Routing } from "express-zod-api";
import { z } from "zod";
import { protectedFactory } from "../endpoints-factory.js";
import { GenreIdSchema, TrackIdSchema, TrackSchema } from "../schemas.js";

const getTracks = protectedFactory.build({
  method: 'get',
  input: z.object({
    favoritesOnly: z.coerce.boolean().optional(),
    genreId: GenreIdSchema.optional()
  }),
  output: z.object({
    items: z.array(TrackSchema)
  }),
  handler: async ({ input: { favoritesOnly, genreId }, ctx: { db, user } }) => {
    const whereClause: any = {};
    
    if (favoritesOnly) {
      whereClause.favoritedBy = { some: { userId: user.id } };
    }
    
    if (genreId) {
      whereClause.genres = { some: { id: genreId } };
    }

    const tracks = await db.track.findMany({
      where: whereClause,
      include: {
        genres: true,
        favoritedBy: {
          where: { userId: user.id },
          select: { userId: true }
        }
      }
    });

    const mappedTracks = tracks.map(t => {
      const { fileName, favoritedBy, ...rest } = t;
      return {
        ...rest,
        isFavorite: favoritedBy.length > 0,
        file: {
          name: fileName,
          uri: `/static/${fileName}`
        }
      };
    })
    return { items: mappedTracks };
  },
});

const toggleFavorite = protectedFactory.buildVoid({
  method: 'post',
  input: z.object({
    id: TrackIdSchema,
    isFavorite: z.boolean(),
  }),
  handler: async ({ input: { id, isFavorite }, ctx: { db, user } }) => {
    if (isFavorite) {
      await db.favoriteTrack.upsert({
        where: {
          userId_trackId: { userId: user.id, trackId: id }
        },
        create: { userId: user.id, trackId: id },
        update: {}
      });
    } else {
      await db.favoriteTrack.deleteMany({
        where: { userId: user.id, trackId: id }
      });
    }
  },
});

const tracksRouting: Routing = {
  'get /': getTracks,
  'post /:id/favorite': toggleFavorite,
};

export default tracksRouting;