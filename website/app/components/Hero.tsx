"use client";

import Image from "next/image";
import Link from "next/link";

export default function Hero({ movie }: { movie: any }) {
  if (!movie) return null;

  const background =
    movie.backdrop ||
    movie.backdrop_path ||
    movie.poster ||
    movie.poster_path ||
    "/images/logo.png";
  const title = movie.title || movie.name || "NIPFLIX";
  const playable = movie.available === true && movie.published === true;

  return (
    <section className="relative min-h-[680px] overflow-hidden md:h-[82vh] md:min-h-[620px]">
      <Image
        src={
          typeof background === "string" && background.startsWith("http")
            ? background
            : typeof movie.backdrop_path === "string"
              ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}`
              : background
        }
        alt={title}
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.95)_0%,rgba(0,0,0,.72)_38%,rgba(0,0,0,.12)_72%,transparent_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(0deg,#000_0%,rgba(0,0,0,.5)_16%,transparent_55%)]" />

      <div className="absolute bottom-12 left-5 right-5 z-10 max-w-3xl md:bottom-20 md:left-12 md:right-auto">
        <p className="mb-4 text-xs font-black uppercase tracking-[0.35em] text-red-500">
          NIPFLIX Featured
        </p>
        <h1 className="max-w-3xl text-4xl font-black leading-[0.95] sm:text-6xl md:text-7xl">
          {title}
        </h1>
        <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-gray-300 md:text-base">
          {movie.year && <span>{movie.year}</span>}
          {movie.category && <span>{movie.category}</span>}
          {movie.runtime && <span>{movie.runtime} min</span>}
          {playable && <span className="rounded-full border border-white/15 px-3 py-1 text-xs font-bold">Available</span>}
        </div>
        {movie.description && (
          <p className="mt-5 line-clamp-4 max-w-2xl text-base leading-7 text-gray-200 md:text-lg">
            {movie.description || movie.overview}
          </p>
        )}
        <div className="mt-7 flex flex-wrap gap-3">
          {playable ? (
            <Link href={`/player/${movie.id}`} className="rounded-lg bg-white px-6 py-3 font-black text-black transition hover:bg-gray-200">
              Play
            </Link>
          ) : (
            <button type="button" disabled className="cursor-not-allowed rounded-lg bg-white/10 px-6 py-3 font-black text-gray-400" title="Playback is unavailable">
              Play unavailable
            </button>
          )}
          <Link href={`/movie/${movie.id}`} className="rounded-lg border border-white/15 bg-black/30 px-6 py-3 font-black backdrop-blur">
            More info
          </Link>
        </div>
      </div>
    </section>
  );
}
