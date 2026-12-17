import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUser } from "@/app/lib/auth";
import { resolveOwnedProfile } from "@/app/lib/profile-security";
import Player from "./Player";

export default async function PlayerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let user;

  try {
    user = await getCurrentUser();
  } catch {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080808] px-6 text-center text-white">
        <div className="max-w-md">
          <h1 className="text-2xl font-semibold">Playback unavailable</h1>
          <p className="mt-3 text-sm leading-6 text-white/55">
            The existing account database could not be reached. No playback
            access was granted.
          </p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080808] px-6 text-center text-white">
        <div>
          <h1 className="text-2xl font-semibold">Sign in to watch</h1>
          <Link href="/login" className="mt-5 inline-flex rounded-full bg-white px-6 py-3 font-semibold text-black">
            Sign in
          </Link>
        </div>
      </main>
    );
  }

  let movie: Awaited<ReturnType<typeof prisma.movie.findFirst>> = null;
  let initialProgress = 0;
  try {
    movie = await prisma.movie.findFirst({
      where: {
        id,
        published: true,
        available: true,
      },
    });
    if (movie) {
      const cookieStore = await cookies();
      const requestedProfileId =
        cookieStore.get("active-profile")?.value ?? null;
      const profile =
        requestedProfileId === null
          ? null
          : await resolveOwnedProfile(user.id, requestedProfileId);
      const progress = await prisma.watchProgress.findFirst({
        where: {
          userId: user.id,
          mediaId: movie.id,
          mediaType: "MOVIE",
          profileId: profile?.id ?? null,
        },
        select: { progress: true },
      });
      initialProgress = progress?.progress ?? 0;
    }
  } catch {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080808] px-6 text-center text-white">
        <div className="max-w-md">
          <h1 className="text-2xl font-semibold">Playback unavailable</h1>
          <p className="mt-3 text-sm leading-6 text-white/55">
            The catalog could not be loaded from the existing database.
          </p>
        </div>
      </main>
    );
  }

  if (!movie) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080808] px-6 text-center text-white">
        <div>
          <h1 className="text-2xl font-semibold">Title unavailable</h1>
          <p className="mt-3 text-sm text-white/55">
            This title is unpublished or has no confirmed playback source.
          </p>
          <Link href="/" className="mt-5 inline-flex text-sm text-white/75 hover:text-white">
            Return home
          </Link>
        </div>
      </main>
    );
  }

  const backdrop = movie.backdrop || movie.poster;

  return (
    <main className="-mt-24 min-h-screen bg-[#080808] pb-16 text-white">
      <header className="absolute inset-x-0 top-0 z-30 flex h-16 items-center justify-between bg-gradient-to-b from-black/80 to-transparent px-4 sm:px-7">
        <Link href={`/movie/${movie.id}`} className="text-sm font-semibold text-white/75 transition hover:text-white">
          <span aria-hidden="true">←</span> <span className="hidden sm:inline">Back to details</span>
          <span className="sm:hidden">Back</span>
        </Link>
        <Link href="/" className="text-xl font-black tracking-[-.07em] text-red-500">
          NIPFLIX
        </Link>
      </header>

      <section className="relative overflow-hidden px-3 pb-8 pt-20 sm:px-6 lg:px-10 lg:pt-24">
        <div className="absolute inset-0 opacity-20">
          <Image
            src={backdrop}
            alt=""
            fill
            sizes="100vw"
            className="object-cover blur-2xl"
          />
        </div>
        <div className="absolute inset-0 bg-[#080808]/80" />
        <div className="relative mx-auto max-w-[1440px]">
          <div className="mb-4 flex items-end justify-between gap-4 px-1">
            <div>
              <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
                {movie.title}
              </h1>
              <p className="mt-1 text-xs text-white/50 sm:text-sm">
                {movie.year || ""}{movie.category ? ` · ${movie.category}` : ""}
              </p>
            </div>
          </div>
          <div className="overflow-hidden rounded-xl border border-white/10 bg-black shadow-[0_35px_100px_rgba(0,0,0,.65)] sm:rounded-2xl">
            <Player
              movie={{
                id: movie.id,
                title: movie.title,
                poster: movie.poster,
                description: movie.description,
              }}
              initialProgress={initialProgress}
            />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] gap-5 px-5 pt-4 sm:px-8 md:grid-cols-[160px_1fr] lg:px-10">
        <div className="relative hidden aspect-[2/3] overflow-hidden rounded-xl bg-white/[.04] md:block">
          <Image
            src={movie.poster}
            alt=""
            fill
            sizes="160px"
            className="object-cover"
          />
        </div>
        <div className="max-w-3xl">
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-white/55">
            {movie.year && <span>{movie.year}</span>}
            {movie.runtimeMinutes && <span>{movie.runtimeMinutes} min</span>}
            {movie.ageRating && <span>{movie.ageRating}</span>}
            {movie.category && <span>{movie.category}</span>}
          </div>
          {movie.description && (
            <p className="mt-4 text-sm leading-7 text-white/70 sm:text-base">
              {movie.description}
            </p>
          )}
          <Link
            href={`/movie/${movie.id}`}
            className="mt-5 inline-flex text-sm font-semibold text-white/65 transition hover:text-white"
          >
            View title details <span className="ml-2" aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
