-- AlterTable
ALTER TABLE "Track" ADD COLUMN     "totalDownloads" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "totalMeaningfulPlays" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "UserTrackAnalytics" (
    "userId" TEXT NOT NULL,
    "trackId" TEXT NOT NULL,
    "rawPlays" INTEGER NOT NULL DEFAULT 0,
    "meaningfulPlays" INTEGER NOT NULL DEFAULT 0,
    "completions" INTEGER NOT NULL DEFAULT 0,
    "downloads" INTEGER NOT NULL DEFAULT 0,
    "lastPlayedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserTrackAnalytics_pkey" PRIMARY KEY ("userId","trackId")
);

-- AddForeignKey
ALTER TABLE "UserTrackAnalytics" ADD CONSTRAINT "UserTrackAnalytics_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserTrackAnalytics" ADD CONSTRAINT "UserTrackAnalytics_trackId_fkey" FOREIGN KEY ("trackId") REFERENCES "Track"("id") ON DELETE CASCADE ON UPDATE CASCADE;
