import { type Routing } from "express-zod-api";
import { z } from "zod";
import { protectedFactory } from "../endpoints-factory.js";
import { TrackSchema } from "../schemas.js";

const getTracks = protectedFactory.build({
  method: 'get',
  input: z.object({}),
  output: z.object({
    items: z.array(TrackSchema)
  }),
  handler: async ({ ctx: { db } }) => {
    const tracks = await db.track.findMany();
    const mappedTracks = tracks.map(t => {
      const { fileName, ...rest } = t;
      return {
        ...rest,
        file: {
          name: fileName,
          uri: `/static/${fileName}`
        }
      };
    })
    return { items: mappedTracks };
  },
});

const tracksRouting: Routing = {
  'get /': getTracks,
};

export default tracksRouting;