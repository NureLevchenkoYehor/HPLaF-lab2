import { type Routing } from "express-zod-api";
import { z } from "zod";
import { protectedFactory } from "../endpoints-factory.js";
import { AnalyticsEventSchema, GenreIdSchema, TrackIdSchema, TrackSchema } from "../schemas.js";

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

const registerAnalytics = protectedFactory.buildVoid({
  method: 'post',
  input: z.object({
    id: TrackIdSchema,
    event: AnalyticsEventSchema,
  }),
  handler: async ({ input: { id, event }, ctx: { db, user } }) => {
    await db.$transaction(async (tx) => {
      let userAnalyticsUpdate: any = { lastPlayedAt: new Date() };
      let trackUpdate: any = {};

      switch (event) {
        case 'raw':
          userAnalyticsUpdate.rawPlays = { increment: 1 };
          break;
        case 'meaningful':
          userAnalyticsUpdate.meaningfulPlays = { increment: 1 };
          trackUpdate.totalMeaningfulPlays = { increment: 1 };
          break;
        case 'completion':
          userAnalyticsUpdate.completions = { increment: 1 };
          break;
        case 'download':
          userAnalyticsUpdate.downloads = { increment: 1 };
          trackUpdate.totalDownloads = { increment: 1 };
          break;
      }

      await tx.userTrackAnalytics.upsert({
        where: {
          userId_trackId: { userId: user.id, trackId: id }
        },
        update: userAnalyticsUpdate,
        create: {
          userId: user.id,
          trackId: id,
          rawPlays: event === 'raw' ? 1 : 0,
          meaningfulPlays: event === 'meaningful' ? 1 : 0,
          completions: event === 'completion' ? 1 : 0,
          downloads: event === 'download' ? 1 : 0,
        }
      });

      if (Object.keys(trackUpdate).length > 0) {
        await tx.track.update({
          where: { id },
          data: trackUpdate
        });
      }
    });
  },
});

const tracksRouting: Routing = {
  'get /': getTracks,
  'post /:id/favorite': toggleFavorite,
  'post /:id/analytics': registerAnalytics,
};

export default tracksRouting;