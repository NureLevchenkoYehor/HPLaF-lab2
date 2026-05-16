import { type Routing } from "express-zod-api";
import { z } from "zod";
import { protectedFactory } from "../endpoints-factory.js";
import { PlaylistDetailsSchema, PlaylistIdSchema, PlaylistSummarySchema, PlaylistTitleSchema, UserIdSchema } from "../schemas.js";
import createHttpError from "http-errors";

const getPlaylist = protectedFactory.build({
  method: 'get',
  input: z.object({
    id: PlaylistIdSchema
  }),
  output: PlaylistDetailsSchema,
  handler: async ({ input: { id }, ctx: { db } }) => {
    const playlist = await db.playlist.findUnique({
      where: { id },
      include: {
        tracks: {
          include: { track: true },
          orderBy: { order: 'asc' }
        }
      }
    });

    if (!playlist) throw createHttpError(404, "Not found");

    const playlistTracks = playlist.tracks.map(t => {
      const { track, ...rest } = t;
      const { fileName, ...trackRest } = track;
      return {
        ...rest,
        track: {
          ...trackRest,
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
  handler: async ({ input: { ownerId }, ctx: { db } }) => {
    const items = await db.playlist.findMany({
      where: ownerId ? { userId: ownerId } : {}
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

const playlistsRouting: Routing = {
  'get /': getPlaylists,
  'get /:id': getPlaylist,
  'post /': createPlaylist,
  'patch /:id': updatePlaylist
};

export default playlistsRouting;