"use client";

import Image from "next/image";
import Link from "next/link";

type FeaturedMovie = {
  id: string;
  title: string;
  backdrop: string | null;
  poster: string;
  description: string | null;
  year: number | null;
  category: string | null;
  runtimeMinutes: number | null;
  playable: boolean;
};

export default function Hero({ movie }: { movie: FeaturedMovie }) {
  const background = movie.backdrop || movie.poster || "/images/logo.png";

  return (
    <section className="relative min-h-[690px] overflow-hidden md:h-[88svh] md:min-h-[680px]">
      <Image
        src={background}
        alt=""
        fill
        preload
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,5,5,.96)_0%,rgba(5,5,5,.78)_35%,rgba(5,5,5,.18)_75%,rgba(5,5,5,.08)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(0deg,#080808_0%,rgba(8,8,8,.68)_14%,transparent_58%)]" />

      <div className="absolute bottom-14 left-5 right-5 z-10 max-w-3xl md:bottom-24 md:left-12 md:right-auto">
        <p className="mb-4 text-xs font-bold uppercase tracking-[.3em] text-red-400">
          Selected for NIPFLIX
        </p>
        <h1 className="max-w-3xl text-5xl font-semibold leading-[.95] tracking-[-.045em] sm:text-6xl md:text-8xl">
          {movie.title}
        </h1>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/75">
          {movie.year && <span>{movie.year}</span>}
          {movie.category && <span>{movie.category}</span>}
          {movie.runtimeMinutes && <span>{movie.runtimeMinutes} min</span>}
        </div>
        {movie.description && (
          <p className="mt-5 line-clamp-3 max-w-2xl text-base leading-7 text-white/75 md:text-lg">
            {movie.description}
          </p>
        )}
        <div className="mt-7 flex flex-wrap gap-3">
          {movie.playable ? (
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
              title="Playback is unavailable"
              className="inline-flex min-h-12 cursor-not-allowed items-center gap-2 rounded-full bg-white/10 px-7 font-bold text-white/40"
            >
              Playback unavailable
            </button>
          )}
          <Link
            href={`/movie/${movie.id}`}
            className="inline-flex min-h-12 items-center rounded-full border border-white/25 bg-black/25 px-7 font-bold backdrop-blur transition hover:bg-white/10"
          >
            More info <span className="ml-2" aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
