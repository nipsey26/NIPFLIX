import { NextResponse } from "next/server";
import { requireAdmin } from "@/app/lib/admin";
import { prisma } from "@/app/lib/prisma";

export async function GET() {
  const admin = await requireAdmin();

  if ("error" in admin) {
    return NextResponse.json(
      { error: admin.error },
      { status: admin.status }
    );
  }

  try {
    const [
      movieCount,
      tvShowCount,
      episodeCount,
      publishedMovies,
      publishedShows,
      publishedEpisodes,
      pendingUploads,
      failedUploads,
      recentlyAddedMovies,
      recentlyUpdatedMovies,
      recentlyAddedShows,
      recentlyUpdatedShows,
    ] = await Promise.all([
      prisma.movie.count(),
      prisma.tVShow.count(),
      prisma.episode.count(),
      prisma.movie.count({ where: { published: true } }),
      prisma.tVShow.count({ where: { published: true } }),
      prisma.episode.count({ where: { published: true } }),
      prisma.mediaUpload.count({ where: { status: { in: ["PENDING", "PROCESSING"] } } }),
      prisma.mediaUpload.count({ where: { status: "FAILED" } }),
      prisma.movie.findMany({ orderBy: { createdAt: "desc" }, take: 5, select: { id: true, title: true, poster: true, createdAt: true, published: true } }),
      prisma.movie.findMany({ orderBy: { updatedAt: "desc" }, take: 5, select: { id: true, title: true, poster: true, updatedAt: true, published: true } }),
      prisma.tVShow.findMany({ orderBy: { createdAt: "desc" }, take: 5, select: { id: true, title: true, poster: true, createdAt: true, published: true } }),
      prisma.tVShow.findMany({ orderBy: { updatedAt: "desc" }, take: 5, select: { id: true, title: true, poster: true, updatedAt: true, published: true } }),
    ]);

    return NextResponse.json({
      movies: movieCount,
      tvShows: tvShowCount,
      episodes: episodeCount,
      published: publishedMovies + publishedShows + publishedEpisodes,
      drafts: (movieCount - publishedMovies) + (tvShowCount - publishedShows) + (episodeCount - publishedEpisodes),
      pendingUploads,
      failedUploads,
      recentlyAdded: [
        ...recentlyAddedMovies.map((item) => ({ ...item, type: "MOVIE" })),
        ...recentlyAddedShows.map((item) => ({ ...item, type: "TV_SHOW" })),
      ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 8),
      recentlyUpdated: [
        ...recentlyUpdatedMovies.map((item) => ({ ...item, type: "MOVIE" })),
        ...recentlyUpdatedShows.map((item) => ({ ...item, type: "TV_SHOW" })),
      ].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 8),
    });
  } catch {
    return NextResponse.json(
      { error: "Could not load dashboard" },
      { status: 500 }
    );
  }
}