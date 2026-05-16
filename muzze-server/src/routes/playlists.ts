import { type Routing } from "express-zod-api";
import { z } from "zod";
import { protectedFactory } from "../endpoints-factory.js";
import { PlaylistDetailsSchema, PlaylistIdSchema, PlaylistSummarySchema, PlaylistTitleSchema, TrackIdSchema, UserIdSchema } from "../schemas.js";
import createHttpError from "http-errors";

const getPlaylist = protectedFactory.build({
  method: 'get',
  input: z.object({
    id: PlaylistIdSchema
  }),
  output: PlaylistDetailsSchema,
  handler: async ({ input: { id }, ctx: { db, user } }) => {
    const playlist = await db.playlist.findUnique({
      where: { id },
      include: {
        tracks: {
          include: {
            track: {
              include: {
                genres: true,
                favoritedBy: {
                  where: { userId: user.id },
                  select: { userId: true }
                }
              }
            }
          },
          orderBy: { order: 'asc' }
        }
      }
    });

    if (!playlist) throw createHttpError(404, "Not found");

    const playlistTracks = playlist.tracks.map(t => {
      const { track, ...rest } = t;
      const { fileName, favoritedBy, ...trackRest } = track;
      return {
        ...rest,
        track: {
          ...trackRest,
          isFavorite: favoritedBy.length > 0,
          file: {
            name: fileName,
            uri: `/static/${fileName}`
          }
        }
      };
    })

    return { ...playlist, tracks: playlistTracks };
  },
});

const getPlaylists = protectedFactory.build({
  method: 'get',
  input: z.object({
    ownerId: UserIdSchema.optional()
  }),
  output: z.object({ items: z.array(PlaylistSummarySchema) }),
  handler: async ({ input: { ownerId }, ctx: { db, user } }) => {
    const items = await db.playlist.findMany({
      where: { userId: ownerId || user.id }
    });

    return { items };
  }
});

const createPlaylist = protectedFactory.build({
  method: 'post',
  input: z.object({
    title: PlaylistTitleSchema
  }),
  output: PlaylistSummarySchema,
  handler: async ({ input: { title }, ctx: { db, user } }) => {
    const playlist = await db.playlist.create({
      data: {
        title,
        userId: user.id,
      }
    })

    return playlist;
  },
});

const updatePlaylist = protectedFactory.buildVoid({
  method: 'patch',
  input: z.object({
    id: PlaylistIdSchema,
    title: PlaylistTitleSchema,
  }),
  handler: async ({ input: { id, title }, ctx: { db, user } }) => {
    const playlist = await db.playlist.findUnique({
      where: { id }
    });

    if (!playlist) {
      throw createHttpError(404, "Playlist not found");
    }

    if (playlist.userId !== user.id) {
      throw createHttpError(403, "You do not have permission to update this playlist");
    }

    if (title) {
      await db.playlist.update({
        where: { id },
        data: { title }
      });
    }
  },
});

const addTrackToPlaylist = protectedFactory.buildVoid({
  method: 'post',
  input: z.object({
    id: PlaylistIdSchema,
    trackId: TrackIdSchema,
  }),
  handler: async ({ input: { id, trackId }, ctx: { db, user } }) => {
    const playlist = await db.playlist.findUnique({ where: { id } });
    if (!playlist || playlist.userId !== user.id) {
      throw createHttpError(403, "Not allowed");
    }

    const existing = await db.playlistTrack.findUnique({
      where: { playlistId_trackId: { playlistId: id, trackId } }
    });

    if (!existing) {
      const lastTrack = await db.playlistTrack.findFirst({
        where: { playlistId: id },
        orderBy: { order: 'desc' }
      });
      const nextOrder = lastTrack ? lastTrack.order + 1 : 0;

      await db.playlistTrack.create({
        data: { playlistId: id, trackId, order: nextOrder }
      });
    }
  },
});

const removeTrackFromPlaylist = protectedFactory.buildVoid({
  method: 'delete',
  input: z.object({
    id: PlaylistIdSchema,
    trackId: TrackIdSchema,
  }),
  handler: async ({ input: { id, trackId }, ctx: { db, user } }) => {
    const playlist = await db.playlist.findUnique({ where: { id } });
    if (!playlist || playlist.userId !== user.id) {
      throw createHttpError(403, "Not allowed");
    }

    await db.playlistTrack.deleteMany({
      where: { playlistId: id, trackId }
    });
  },
});

const getTrackPlaylists = protectedFactory.build({
  method: 'get',
  input: z.object({ trackId: TrackIdSchema }),
  output: z.object({ playlistIds: z.array(PlaylistIdSchema) }),
  handler: async ({ input: { trackId }, ctx: { db, user } }) => {
    const records = await db.playlistTrack.findMany({
      where: { trackId, playlist: { userId: user.id } },
      select: { playlistId: true }
    });
    return { playlistIds: records.map(r => r.playlistId) };
  }
});

const syncTrackPlaylists = protectedFactory.buildVoid({
  method: 'post',
  input: z.object({
    trackId: TrackIdSchema,
    playlistIds: z.array(PlaylistIdSchema)
  }),
  handler: async ({ input: { trackId, playlistIds }, ctx: { db, user } }) => {
    const userPlaylists = await db.playlist.findMany({
      where: { userId: user.id },
      select: { id: true }
    });
    const validPlaylistIds = new Set(userPlaylists.map(p => p.id));
    const targetPlaylistIds = playlistIds.filter(id => validPlaylistIds.has(id));

    const currentRecords = await db.playlistTrack.findMany({
      where: { trackId, playlist: { userId: user.id } },
      select: { playlistId: true }
    });
    const currentPlaylistIds = new Set(currentRecords.map(r => r.playlistId));

    const toAdd = targetPlaylistIds.filter(id => !currentPlaylistIds.has(id));
    const toRemove = [...currentPlaylistIds].filter(id => !targetPlaylistIds.includes(id));

    await db.$transaction(async (tx) => {
      if (toRemove.length > 0) {
        await tx.playlistTrack.deleteMany({
          where: { trackId, playlistId: { in: toRemove } }
        });
      }

      for (const pId of toAdd) {
        const lastTrack = await tx.playlistTrack.findFirst({
          where: { playlistId: pId },
          orderBy: { order: 'desc' }
        });
        const nextOrder = lastTrack ? lastTrack.order + 1 : 0;

        await tx.playlistTrack.create({
          data: { playlistId: pId, trackId, order: nextOrder }
        });
      }
    });
  }
});

const deletePlaylist = protectedFactory.buildVoid({
  method: 'delete',
  input: z.object({
    id: PlaylistIdSchema,
  }),
  handler: async ({ input: { id }, ctx: { db, user } }) => {
    const playlist = await db.playlist.findUnique({
      where: { id }
    });

    if (!playlist) {
      throw createHttpError(404, "Playlist not found");
    }

    if (playlist.userId !== user.id) {
      throw createHttpError(403, "You do not have permission to delete this playlist");
    }

    // Каскадне видалення зв'язків у PlaylistTrack відбудеться автоматично завдяки onDelete: Cascade у Prisma
    await db.playlist.delete({
      where: { id }
    });
  },
});

const playlistsRouting: Routing = {
  'get /': getPlaylists,
  'get /:id': getPlaylist,
  'post /': createPlaylist,
  'patch /:id': updatePlaylist,
  'delete /:id': deletePlaylist,
  'post /:id/tracks': addTrackToPlaylist,
  'delete /:id/tracks/:trackId': removeTrackFromPlaylist,
  'get /track/:trackId': getTrackPlaylists,
  'post /track/:trackId': syncTrackPlaylists,
};

export default playlistsRouting;