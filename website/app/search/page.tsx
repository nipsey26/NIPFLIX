import Image from "next/image";
import Link from "next/link";
import { getDatabaseMovies } from "@/app/lib/database";
import { prisma } from "@/app/lib/prisma";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q = "", category = "" } = await searchParams;
  const query = q.trim();
  const selectedCategory = category.trim().slice(0, 100);
  let movies: Awaited<ReturnType<typeof getDatabaseMovies>> = [];
  let categories: string[] = [];
  let databaseUnavailable = false;

  try {
    [movies, categories] = await Promise.all([
      getDatabaseMovies(query, selectedCategory),
      prisma.movie
        .findMany({
          where: { published: true, category: { not: null } },
          select: { category: true },
          distinct: ["category"],
          orderBy: { category: "asc" },
        })
        .then((items) =>
          items
            .map((item) => item.category)
            .filter((value): value is string => Boolean(value?.trim()))
        ),
    ]);
  } catch {
    databaseUnavailable = true;
  }

  return (
    <main className="-mt-24 min-h-screen bg-[#080808] px-5 pb-20 pt-28 text-white md:px-10">
      <section className="mx-auto max-w-[1500px]">
        <p className="text-xs font-bold uppercase tracking-[.28em] text-red-400">
          NIPFLIX Library
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-.04em] md:text-6xl">
          Browse titles
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-white/50 md:text-base">
          Search the published catalog. Only titles in the library are shown.
        </p>

        <form className="mt-8 max-w-2xl" role="search">
          <label className="sr-only" htmlFor="catalog-search">
            Search movies
          </label>
          <div className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/[.04] p-2 focus-within:border-white/25 sm:flex-row sm:rounded-full sm:p-1.5">
            <input
              id="catalog-search"
              name="q"
              type="search"
              placeholder="Search by title or genre"
              defaultValue={query}
              className="min-w-0 flex-1 bg-transparent px-4 text-sm outline-none placeholder:text-white/35"
            />
            <div className="flex gap-2">
              <label className="sr-only" htmlFor="catalog-category">
                Filter by category
              </label>
              <select
                id="catalog-category"
                name="category"
                defaultValue={selectedCategory}
                className="min-h-10 min-w-0 flex-1 rounded-full border border-white/10 bg-[#151515] px-4 text-sm text-white sm:flex-none"
              >
                <option value="">All categories</option>
                {categories.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
              <button
                type="submit"
                className="min-h-10 rounded-full bg-white px-5 text-sm font-bold text-black transition hover:bg-white/85"
              >
                Search
              </button>
            </div>
          </div>
        </form>

        {databaseUnavailable && (
          <div className="mt-8 rounded-2xl border border-amber-200/15 bg-amber-200/[.06] p-5 text-sm leading-6 text-amber-100/85">
            The catalog connection is unavailable. Search results cannot be
            loaded, and no external or sample titles are being substituted.
          </div>
        )}

        {!databaseUnavailable && (query || selectedCategory) && (
          <p className="mt-8 text-sm text-white/45">
            {movies.length} {movies.length === 1 ? "result" : "results"} for{" "}
            {query && <span className="font-medium text-white/75">“{query}”</span>}
            {query && selectedCategory && " in "}
            {selectedCategory && (
              <span className="font-medium text-white/75">{selectedCategory}</span>
            )}
          </p>
        )}

        {!databaseUnavailable && (query || selectedCategory) && movies.length === 0 && (
          <div className="mt-6 rounded-2xl border border-white/[.08] bg-white/[.025] px-6 py-12 text-center">
            <h2 className="text-xl font-semibold">No matches found</h2>
            <p className="mt-2 text-sm text-white/50">
              Try a different title or category.
            </p>
          </div>
        )}

        {movies.length > 0 && (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {movies.map((movie) => (
              <Link
                key={movie.id}
                href={`/movie/${movie.id}`}
                className="group"
              >
                <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-[#171719] ring-1 ring-white/10 transition group-hover:-translate-y-1 group-hover:ring-white/25">
                  {movie.poster && (
                    <Image
                      src={movie.poster}
                      alt={movie.title}
                      fill
                      sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 16vw"
                      className="object-cover transition duration-500 group-hover:scale-[1.04]"
                    />
                  )}
                </div>
                <h2 className="mt-3 line-clamp-2 text-sm font-semibold text-white/90 group-hover:text-white">
                  {movie.title}
                </h2>
                {movie.year && (
                  <p className="mt-1 text-xs text-white/45">{movie.year}</p>
                )}
              </Link>
            ))}
          </div>
        )}

        {!databaseUnavailable && !query && !selectedCategory && (
          <div className="mt-10 rounded-2xl border border-white/[.08] bg-white/[.025] px-6 py-12 text-center">
            <p className="text-sm text-white/55">
              Enter a title or genre to search the published catalog.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
