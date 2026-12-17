import Image from "next/image";
import Link from "next/link";
import AddToList from "@/app/components/AddToList";
import { prisma } from "@/app/lib/prisma";
import {
  getSimilarTVShows,
  getTVShowDetails,
  getTVShowTrailer,
} from "@/app/tmdb";

export default async function TVPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let localShow:
    | Awaited<ReturnType<typeof prisma.tVShow.findFirst>>
    | null = null;
  let seasons: Array<{
    id: string;
    seasonNumber: number;
    title: string | null;
    episodes: Array<{
      id: string;
      episodeNumber: number;
      title: string;
      description: string | null;
      runtimeMinutes: number | null;
    }>;
  }> = [];
  let catalogUnavailable = false;

  try {
    const result = await prisma.tVShow.findFirst({
      where: {
        published: true,
        OR: [{ id }, { tmdbId: id }],
      },
      include: {
        seasons: {
          where: { published: true },
          orderBy: { seasonNumber: "asc" },
          include: {
            episodes: {
              where: { published: true },
              orderBy: { episodeNumber: "asc" },
              select: {
                id: true,
                episodeNumber: true,
                title: true,
                description: true,
                runtimeMinutes: true,
              },
            },
          },
        },
      },
    });
    if (result) {
      localShow = result;
      seasons = result.seasons;
    }
  } catch {
    catalogUnavailable = true;
  }

  if (catalogUnavailable) {
    return (
      <main className="-mt-24 flex min-h-screen items-center justify-center bg-[#080808] px-6 text-center text-white">
        <div className="max-w-md">
          <h1 className="text-2xl font-semibold">Series unavailable</h1>
          <p className="mt-3 text-sm leading-6 text-white/55">
            The published catalog could not be loaded from the existing database.
          </p>
        </div>
      </main>
    );
  }

  if (localShow) {
    const backdrop = localShow.backdrop || localShow.poster;
    return (
      <main className="-mt-24 min-h-screen overflow-hidden bg-[#080808] text-white">
        <section className="relative flex min-h-[620px] items-end overflow-hidden md:min-h-[740px]">
          {backdrop && (
            <Image
              src={backdrop}
              alt=""
              fill
              preload
              sizes="100vw"
              className="object-cover object-center"
            />
          )}
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,5,5,.95)_0%,rgba(5,5,5,.72)_40%,rgba(5,5,5,.12)_100%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(0deg,#080808_0%,rgba(8,8,8,.7)_18%,transparent_68%)]" />
          <div className="relative z-10 mx-auto w-full max-w-[1500px] px-5 pb-14 pt-36 md:px-12 md:pb-20">
            <Link href="/tv-shows" className="text-sm font-medium text-white/55 transition hover:text-white">
              ← Back to series
            </Link>
            <div className="mt-10 max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[.28em] text-red-400">
                Series
              </p>
              <h1 className="mt-4 text-5xl font-semibold leading-[.98] tracking-[-.05em] sm:text-6xl md:text-8xl">
                {localShow.title}
              </h1>
              <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm text-white/70">
                {localShow.year && <span>{localShow.year}</span>}
                {localShow.category && <span>{localShow.category}</span>}
                {localShow.ageRating && <span>{localShow.ageRating}</span>}
              </div>
              {localShow.description && (
                <p className="mt-6 max-w-2xl text-base leading-7 text-white/75 md:text-lg">
                  {localShow.description}
                </p>
              )}
              <div className="mt-8">
                <AddToList
                  movie={{
                    id: localShow.id,
                    title: localShow.title,
                    poster: localShow.poster,
                    description: localShow.description,
                    mediaType: "tv",
                  }}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1500px] px-5 pb-20 pt-10 md:px-12 md:pt-14">
          <h2 className="text-2xl font-semibold tracking-tight">Episodes</h2>
          {seasons.length === 0 ? (
            <p className="mt-5 rounded-2xl border border-white/[.08] bg-white/[.025] p-6 text-sm text-white/50">
              No published episodes are available yet.
            </p>
          ) : (
            <div className="mt-6 space-y-8">
              {seasons.map((season) => (
                <section key={season.id} aria-label={`Season ${season.seasonNumber}`}>
                  <h3 className="text-lg font-semibold">
                    {season.title || `Season ${season.seasonNumber}`}
                  </h3>
                  {season.episodes.length === 0 ? (
                    <p className="mt-3 text-sm text-white/45">
                      No published episodes in this season.
                    </p>
                  ) : (
                    <div className="mt-3 divide-y divide-white/[.08] rounded-xl border border-white/[.08] bg-white/[.02]">
                      {season.episodes.map((episode) => (
                        <article key={episode.id} className="flex gap-4 p-4 sm:p-5">
                          <span className="pt-0.5 text-sm tabular-nums text-white/40">
                            {String(episode.episodeNumber).padStart(2, "0")}
                          </span>
                          <div>
                            <h4 className="font-semibold">{episode.title}</h4>
                            {episode.runtimeMinutes && (
                              <p className="mt-1 text-xs text-white/40">
                                {episode.runtimeMinutes} min
                              </p>
                            )}
                            {episode.description && (
                              <p className="mt-2 max-w-3xl text-sm leading-6 text-white/55">
                                {episode.description}
                              </p>
                            )}
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              ))}
            </div>
          )}
        </section>
      </main>
    );
  }

  const [show, trailer, similar] = await Promise.all([
    getTVShowDetails(id),
    getTVShowTrailer(id),
    getSimilarTVShows(id),
  ]);
  const backdrop = show.backdrop_path
    ? `https://image.tmdb.org/t/p/original${show.backdrop_path}`
    : null;
  const poster = show.poster_path
    ? `https://image.tmdb.org/t/p/w500${show.poster_path}`
    : null;

  return (
    <main className="-mt-24 min-h-screen overflow-hidden bg-[#080808] text-white">
      <section className="relative flex min-h-[650px] items-end overflow-hidden md:min-h-[760px]">
        {backdrop && (
          <Image
            src={backdrop}
            alt=""
            fill
            preload
            sizes="100vw"
            className="object-cover object-center"
          />
        )}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,5,5,.95)_0%,rgba(5,5,5,.72)_40%,rgba(5,5,5,.12)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,#080808_0%,rgba(8,8,8,.7)_18%,transparent_68%)]" />
        <div className="relative z-10 mx-auto w-full max-w-[1500px] px-5 pb-14 pt-36 md:px-12 md:pb-20">
          <Link href="/tv-shows" className="text-sm font-medium text-white/55 transition hover:text-white">
            ← Back to series
          </Link>
          <div className="mt-10 max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[.28em] text-red-400">Series</p>
            <h1 className="mt-4 text-5xl font-semibold leading-[.98] tracking-[-.05em] sm:text-6xl md:text-8xl">
              {show.name}
            </h1>
            <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm text-white/70">
              {show.first_air_date && <span>{show.first_air_date.slice(0, 4)}</span>}
              {show.vote_average > 0 && <span>{Number(show.vote_average).toFixed(1)} rating</span>}
            </div>
            {show.overview && (
              <p className="mt-6 max-w-2xl text-base leading-7 text-white/75 md:text-lg">
                {show.overview}
              </p>
            )}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <AddToList
                movie={{
                  id: String(show.id || id),
                  title: show.name,
                  poster_path: poster,
                  overview: show.overview,
                  mediaType: "tv",
                }}
              />
              {trailer && (
                <a
                  href={`https://www.youtube.com/watch?v=${encodeURIComponent(trailer.key)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center rounded-full border border-white/25 px-6 text-sm font-semibold transition hover:bg-white/10"
                >
                  Watch trailer
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {similar.length > 0 && (
        <section className="mx-auto max-w-[1500px] px-5 pb-20 pt-10 md:px-12 md:pt-14">
          <h2 className="text-2xl font-semibold tracking-tight">More series</h2>
          <div className="mt-6 flex snap-x gap-4 overflow-x-auto pb-4">
            {similar.map((item: { id: string; name: string; poster_path: string | null }) => (
              <Link
                href={`/tv/${item.id}`}
                key={item.id}
                className="group w-[42vw] max-w-[190px] shrink-0 snap-start"
              >
                <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-[#171719] ring-1 ring-white/10">
                  <Image
                    src={
                      item.poster_path
                        ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
                        : "/images/logo.png"
                    }
                    alt={item.name}
                    fill
                    sizes="(max-width: 640px) 42vw, 190px"
                    className="object-cover transition duration-500 group-hover:scale-[1.04]"
                  />
                </div>
                <h3 className="mt-3 line-clamp-2 text-sm font-semibold text-white/85">
                  {item.name}
                </h3>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
