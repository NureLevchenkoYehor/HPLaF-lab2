import express from "express";
import cors from "cors";
import { type Routing, createServer } from "express-zod-api";
import usersRouting from './routes/users.js';
import playlistsRouting from './routes/playlists.js'
import authRouting from './routes/auth.js'
import tracksRouting from './routes/tracks.js'
import genresRouting from "./routes/genres.js";

const routing: Routing = {
  api: {
    v1: {
      auth: authRouting,
      users: usersRouting,
      playlists: playlistsRouting,
      tracks: tracksRouting,
      genres: genresRouting
    },
  }
};

import { createConfig } from "express-zod-api";

const API_PORT = process.env.API_PORT;
if (!API_PORT) throw new Error("API_PORT is missing");

const config = createConfig({
  http: { listen: API_PORT },
  cors: false,
  beforeRouting: ({ app }) => {
    app.use(cors({
      origin: [
        'http://localhost:5173',
      ],
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
    }));
    app.use('/static', express.static('public'));
  },
});



createServer(config, routing);