import z, { boolean, string } from "zod";


export const LoginSchema = string().trim().min(3).max(20)
  .regex(/^[a-zA-Z0-9_]+$/, "A login can only contain letters, numbers, and underscores");
export const PasswordSchema = string()
  .min(8, "Password must contain at least 8 symbols")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/\d/, "Password must contain at least one digit")
  .regex(/[@$!%*?&]/, "Password must contain at least one special symbol (@$!%*?&)");
export const CredentialsSchema = z.object({
  login: LoginSchema,
  password: PasswordSchema,
});

export const UserIdSchema = z.uuid();
export const UserSchema = z.object({
  id: UserIdSchema,
  login: LoginSchema,
});

export const GenreIdSchema = z.uuid();
export const GenreNameSchema = string().trim().min(3);
export const GenreSchema = z.object({
  id: GenreIdSchema,
  name: GenreNameSchema,
});

export const TrackTotalPlaysSchema = z.number().int().min(0);
export const TrackTotalDownloadsSchema = z.number().int().min(0);
export const TrackIdSchema = z.uuid();
export const TrackTitleSchema = string().trim().min(3);
export const TrackArtistSchema = string().trim().min(3);
export const TrackFileNameSchema = string().trim()
  .min(1, "File name cannot be empty")
  .max(255, "File name is too long")
  .regex(/^[^\\/:*?"<>|]+$/, "Name contains forbidden symbols");
export const CreatedAtSchema = z.date();
export const TrackDurationTimeSchema = z.number().min(0);
export const MediaFileUriSchema = z.string();
export const MediaFileSchema = z.object({
  name: TrackFileNameSchema,
  uri: MediaFileUriSchema
});
export const TrackSchema = z.object({
  id: TrackIdSchema,
  title: TrackTitleSchema,
  artist: TrackArtistSchema,
  duration: TrackDurationTimeSchema,
  file: MediaFileSchema,
  createdAt: CreatedAtSchema,
  isFavorite: boolean(),
  genres: z.array(GenreSchema),
  totalMeaningfulPlays: TrackTotalPlaysSchema,
  totalDownloads: TrackTotalDownloadsSchema,
});

export const PlaylistTrackSchema = z.object({
  order: z.number(),
  track: TrackSchema
});

export const PlaylistIdSchema = z.uuid();
export const PlaylistTitleSchema = string().trim().min(3);
export const PlaylistSummarySchema = z.object({
  id: PlaylistIdSchema,
  title: PlaylistTitleSchema,
  userId: UserIdSchema,
});
export const PlaylistDetailsSchema = PlaylistSummarySchema.extend({
  tracks: z.array(PlaylistTrackSchema)
});

export const FavoriteTrackSchema = z.object({
  userId: UserIdSchema,
  track: TrackSchema,
  addedAt: CreatedAtSchema
});

export const AnalyticsEventSchema = z.enum(['raw', 'meaningful', 'completion', 'download']);
