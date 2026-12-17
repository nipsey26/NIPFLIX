import { prisma } from "@/app/lib/prisma";
import { hasVerifiedBunnySource } from "@/app/lib/media-security";
import Image from "next/image";
import Link from "next/link";
import AddToList from "@/app/components/AddToList";

export default async function MoviePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let movie: Awaited<ReturnType<typeof prisma.movie.findFirst>> = null;

  try {
    movie = await prisma.movie.findFirst({
      where: {
        published: true,
        OR: [{ id }, { tmdbId: id }],
      },
    });
  } catch {
    return (
      <main className="flex min-h-[70svh] items-center justify-center px-6 text-center">
        <div className="max-w-lg">
          <p className="text-xs font-bold uppercase tracking-[.28em] text-red-400">
            NIPFLIX
          </p>
          <h1 className="mt-4 text-3xl font-semibold">Catalog unavailable</h1>
          <p className="mt-3 leading-7 text-white/55">
            Movie details need the existing database connection. No replacement
            catalog is being shown.
          </p>
          <Link
            href="/"
            className="mt-7 inline-flex min-h-11 items-center rounded-full bg-white px-5 font-semibold text-black"
          >
            Return home
          </Link>
        </div>
      </main>
    );
  }

  if (!movie) {
    return (
      <main className="flex min-h-[70svh] items-center justify-center px-6 text-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.28em] text-red-400">
            NIPFLIX
          </p>
          <h1 className="mt-4 text-3xl font-semibold">Title not found</h1>
          <Link href="/" className="mt-6 inline-block text-sm text-white/65 hover:text-white">
            Return to the home page
          </Link>
        </div>
      </main>
    );
  }

  let suggestions: Awaited<ReturnType<typeof prisma.movie.findMany>> = [];
  try {
    suggestions = await prisma.movie.findMany({
      where: {
        published: true,
        category: movie.category || undefined,
        NOT: { id: movie.id },
      },
      take: 12,
      orderBy: { createdAt: "desc" },
    });
  } catch {
    suggestions = [];
  }

  const backdrop = movie.backdrop || movie.poster;
  const playable =
    movie.published &&
    movie.available &&
    hasVerifiedBunnySource(movie);

  return (
    <main className="-mt-24 min-h-screen overflow-hidden bg-[#080808] text-white">
      <section className="relative flex min-h-[640px] items-end overflow-hidden md:min-h-[760px]">
        <Image
          src={backdrop}
          alt=""
          fill
          preload
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,5,5,.95)_0%,rgba(5,5,5,.72)_40%,rgba(5,5,5,.12)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,#080808_0%,rgba(8,8,8,.7)_18%,transparent_68%)]" />

        <div className="relative z-10 mx-auto w-full max-w-[1500px] px-5 pb-14 pt-36 md:px-12 md:pb-20">
          <Link href="/" className="text-sm font-medium text-white/55 transition hover:text-white">
            ← Back to NIPFLIX
          </Link>
          <div className="mt-10 max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[.28em] text-red-400">
              {movie.category || "NIPFLIX selection"}
            </p>
            <h1 className="mt-4 text-5xl font-semibold leading-[.98] tracking-[-.05em] sm:text-6xl md:text-8xl">
              {movie.title}
            </h1>
            <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm text-white/70">
              {movie.year && <span>{movie.year}</span>}
              {movie.runtimeMinutes && <span>{movie.runtimeMinutes} min</span>}
              {movie.ageRating && <span>{movie.ageRating}</span>}
            </div>
            {movie.description && (
              <p className="mt-6 max-w-2xl text-base leading-7 text-white/75 md:text-lg">
                {movie.description}
              </p>
            )}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {playable ? (
                <Link
                  href={`/player/${movie.id}`}
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-7 font-bold text-black transition hover:bg-white/85"
                >
                  <span aria-hidden="true">▶</span> Play
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  title="This title has no confirmed playback source."
                  className="min-h-12 cursor-not-allowed rounded-full bg-white/10 px-7 text-sm font-bold text-white/45"
                >
                  Playback unavailable
                </button>
              )}
              <AddToList
                movie={{
                  id: movie.id,
                  title: movie.title,
                  poster: movie.poster,
                  description: movie.description,
                }}
              />
              {movie.trailerUrl && (
                <a
                  href={movie.trailerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center rounded-full border border-white/25 bg-black/25 px-6 text-sm font-semibold backdrop-blur transition hover:bg-white/10"
                >
                  Watch trailer <span className="ml-2" aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {suggestions.length > 0 && (
        <section className="mx-auto max-w-[1500px] px-5 pb-20 pt-10 md:px-12 md:pt-14">
          <h2 className="text-2xl font-semibold tracking-tight">More like this</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {suggestions.map((item) => (
              <Link
                key={item.id}
                href={`/movie/${item.id}`}
                className="group"
              >
                <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-[#171719] ring-1 ring-white/10">
                  <Image
                    src={item.poster}
                    alt={item.title}
                    fill
                    sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 16vw"
                    className="object-cover transition duration-500 group-hover:scale-[1.04]"
                  />
                </div>
                <h3 className="mt-3 line-clamp-2 text-sm font-semibold text-white/85 group-hover:text-white">
                  {item.title}
                </h3>
                {item.year && <p className="mt-1 text-xs text-white/45">{item.year}</p>}
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
