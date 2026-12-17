"use client";

import Link from "next/link";
import MovieCard from "./MovieCard";

type MovieRowItem = {
  id?: string;
  tmdbId?: string | null;
  title?: string;
  name?: string;
  poster?: string | null;
  poster_path?: string | null;
  year?: number | null;
};

export default function MovieRow({
  title,
  movies,
}: {
  title: string;
  movies: MovieRowItem[];
}) {
  if (!movies.length) return null;

  return (
    <section className="mb-12 md:mb-16" aria-label={title}>
      <div className="mb-4 flex items-end justify-between px-5 md:px-12">
        <h2 className="text-xl font-semibold tracking-tight md:text-2xl">
          {title}
        </h2>
        <Link
          href="/search"
          className="hidden text-sm font-medium text-white/55 transition hover:text-white sm:block"
        >
          Browse titles <span aria-hidden="true">→</span>
        </Link>
      </div>
      <div className="scrollbar-hide flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-5 pb-3 md:gap-4 md:px-12">
        {movies.map((movie) => (
          <MovieCard key={movie.id || movie.tmdbId} movie={movie} />
        ))}
      </div>
    </section>
  );
}
