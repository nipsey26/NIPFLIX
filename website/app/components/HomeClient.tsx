"use client";

import Hero from "./Hero";
import MovieRow from "./MovieRow";
import ContinueWatching from "./ContinueWatching";

type HomeMovie = {
  id: string;
  title: string;
  poster: string;
  backdrop: string | null;
  description: string | null;
  category: string | null;
  year: number | null;
  runtimeMinutes: number | null;
  views: number;
  featured: boolean;
  playable: boolean;
};

type ProgressItem = {
  id: string;
  mediaId: string;
  mediaType: string;
  title: string;
  posterPath: string | null;
  progress: number;
};

export default function HomeClient({
  databaseUnavailable = false,
  featured,
  databaseMovies = [],
  featuredMovies = [],
  categories = [],
  mostWatched = [],
  continueWatching = [],
}: {
  databaseUnavailable?: boolean;
  featured: HomeMovie | null;
  databaseMovies?: HomeMovie[];
  featuredMovies?: HomeMovie[];
  categories?: { title: string; movies: HomeMovie[] }[];
  mostWatched?: HomeMovie[];
  continueWatching?: ProgressItem[];
}) {
  const otherFeatured = featuredMovies.filter(
    (movie) => movie.id !== featured?.id
  );

  return (
    <main className="-mt-24 min-h-screen overflow-hidden bg-[#080808] text-white">
      {databaseUnavailable && (
        <section className="mx-auto max-w-[1500px] px-5 pt-28 md:px-12">
          <div className="rounded-2xl border border-amber-200/15 bg-amber-200/[.06] p-5 md:p-6">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-amber-200">
              Preview mode
            </p>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/75">
              The connected catalog is unavailable. NIPFLIX is showing no
              sample titles or invented playback options.
            </p>
          </div>
        </section>
      )}

      {featured ? (
        <Hero movie={featured} />
      ) : (
        <section className="relative flex min-h-[72svh] items-end overflow-hidden bg-[radial-gradient(ellipse_at_75%_35%,rgba(106,25,30,.38),transparent_42%),linear-gradient(115deg,#090909,#151112_55%,#090909)] px-5 pb-20 pt-32 md:min-h-[82svh] md:px-12 md:pb-24">
          <div className="pointer-events-none absolute inset-0 opacity-30 [background-image:linear-gradient(90deg,transparent_49.8%,rgba(255,255,255,.07)_50%,transparent_50.2%),linear-gradient(rgba(255,255,255,.04)_1px,transparent_1px)] [background-size:120px_100%,100%_120px]" />
          <div className="relative max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[.32em] text-red-400">
              Selected stories
            </p>
            <h1 className="mt-5 text-5xl font-semibold leading-[.98] tracking-[-.05em] sm:text-6xl md:text-8xl">
              Make room
              <br />
              for a good story.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-white/65 md:text-lg">
              {databaseUnavailable
                ? "Your library will appear here when the catalog connection is available."
                : "Your NIPFLIX home is ready for the titles you choose to feature."}
            </p>
            <a
              href="/search"
              className="mt-8 inline-flex min-h-12 items-center rounded-full border border-white/20 px-6 text-sm font-bold transition hover:border-white/50 hover:bg-white/10"
            >
              Explore the library
            </a>
          </div>
        </section>
      )}

      <div className="relative z-10 mx-auto max-w-[1600px] pb-20 pt-10 md:pt-14">
        <ContinueWatching items={continueWatching} />

        {otherFeatured.length > 0 && (
          <MovieRow title="Featured" movies={otherFeatured} />
        )}

        {mostWatched.length > 0 && (
          <MovieRow title="Most watched" movies={mostWatched} />
        )}

        {databaseMovies.length > 0 ? (
          <MovieRow title="Recently added" movies={databaseMovies} />
        ) : !databaseUnavailable ? (
          <section className="px-5 py-10 md:px-12">
            <div className="rounded-2xl border border-white/10 bg-white/[.025] px-6 py-10 text-center md:py-14">
              <p className="text-xs font-bold uppercase tracking-[.25em] text-white/40">
                Your library
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight md:text-3xl">
                No titles have been published yet
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-white/55">
                Published movies will appear here. An administrator can choose
                a featured title from the content studio.
              </p>
            </div>
          </section>
        ) : null}

        {categories.map(
          (category) =>
            category.movies.length > 0 && (
              <MovieRow
                key={category.title}
                title={category.title}
                movies={category.movies}
              />
            )
        )}
      </div>
    </main>
  );
}
