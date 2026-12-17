import { prisma } from "@/app/lib/prisma";


export async function saveWatchProgress({

  userId,

  mediaId,

  mediaType = "movie",

  title,

  posterPath,

  overview,

  progress,

}: {

  userId: string;

  mediaId: string;

  mediaType?: string;

  title: string;

  posterPath?: string;

  overview?: string;

  progress: number;

}) {


  const existing = await prisma.watchProgress.findFirst({
    where: {
      userId,
      profileId: null,
      mediaId,
      mediaType,
      seasonNumber: null,
      episodeNumber: null,
    },
  });

  const saved = existing
    ? await prisma.watchProgress.update({
        where: { id: existing.id },
        data: { progress, title, posterPath, overview },
      })
    : await prisma.watchProgress.create({
        data: {
          userId,
          profileId: null,
          mediaId,
          mediaType,
          seasonNumber: null,
          episodeNumber: null,
          title,
          posterPath,
          overview,
          progress,
        },
      });



  return saved;


}