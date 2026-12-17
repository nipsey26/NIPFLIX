import { cookies } from "next/headers";
import { getCurrentUser } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import { hasVerifiedBunnySource } from "@/app/lib/media-security";
import { resolveOwnedProfile } from "@/app/lib/profile-security";
import HomeClient from "./components/HomeClient";

export default async function HomePage() {
  let movies: Awaited<ReturnType<typeof prisma.movie.findMany>> = [];
  let featured: Awaited<ReturnType<typeof prisma.movie.findFirst>> = null;
  let continueWatching: {
    id: string;
    mediaId: string;
    mediaType: string;
    title: string;
    posterPath: string | null;
    progress: number;
  }[] = [];
  let databaseUnavailable = false;

  try {
    movies = await prisma.movie.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
    });

    featured = await prisma.movie.findFirst({
      where: { published: true, featured: true },
      orderBy: { updatedAt: "desc" },
    });

    const user = await getCurrentUser();
    if (user) {
      const cookieStore = await cookies();
      const requestedProfileId =
        cookieStore.get("active-profile")?.value ?? null;
      const profile =
        requestedProfileId === null
          ? null
          : await resolveOwnedProfile(user.id, requestedProfileId);
      continueWatching = await prisma.watchProgress.findMany({
        where: {
          userId: user.id,
          profileId: profile?.id ?? null,
          progress: { gt: 0, lt: 1 },
        },
        orderBy: { updatedAt: "desc" },
        take: 12,
        select: {
          id: true,
          mediaId: true,
          mediaType: true,
          title: true,
          posterPath: true,
          progress: true,
        },
      });
    }
  } catch {
    databaseUnavailable = true;
  }

  const availableCategories = [
    ...new Set(
      movies
        .map((movie) => movie.category?.trim())
        .filter((category): category is string => Boolean(category))
    ),
  ];
  const categories = availableCategories.map((category) => ({
    title: category,
    movies: movies.filter((movie) => movie.category === category),
  }));
  const mostWatched = [...movies]
    .filter((movie) => movie.views > 0)
    .sort((a, b) => b.views - a.views)
    .slice(0, 12);
  const toCatalogCard = (movie: (typeof movies)[number]) => ({
    id: movie.id,
    title: movie.title,
    poster: movie.poster,
    backdrop: movie.backdrop,
    description: movie.description,
    category: movie.category,
    year: movie.year,
    runtimeMinutes: movie.runtimeMinutes,
    views: movie.views,
    featured: movie.featured,
    playable:
      movie.published &&
      movie.available &&
      hasVerifiedBunnySource(movie),
  });

  return (
    <HomeClient
      databaseUnavailable={databaseUnavailable}
      featured={featured ? toCatalogCard(featured) : null}
      databaseMovies={movies.map(toCatalogCard)}
      featuredMovies={movies
        .filter((movie) => movie.featured)
        .map(toCatalogCard)}
      categories={categories.map((category) => ({
        title: category.title,
        movies: category.movies.map(toCatalogCard),
      }))}
      mostWatched={mostWatched.map(toCatalogCard)}
      continueWatching={continueWatching}
    />
  );
}
