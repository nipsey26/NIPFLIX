"use client";

import Link from "next/link";
import AddToList from "./AddToList";

type Movie = {
  id: string;
  title: string;
  poster?: string | null;
  description?: string | null;
  available: boolean;
  published: boolean;
  trailerUrl?: string | null;
};

export default function MovieActions({ movie }: { movie: Movie }) {
  return (
    <div className="flex flex-wrap items-center gap-3 py-6">
      {movie.available && movie.published ? (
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
          className="min-h-12 cursor-not-allowed rounded-full bg-white/10 px-6 text-sm font-bold text-white/45"
        >
          Playback unavailable
        </button>
      )}
      <AddToList movie={movie} />
      {movie.trailerUrl && (
        <a
          href={movie.trailerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 items-center rounded-full border border-white/25 px-6 text-sm font-semibold transition hover:bg-white/10"
        >
          Watch trailer
        </a>
      )}
    </div>
  );
}
