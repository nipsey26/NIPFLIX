"use client";

import Image from "next/image";
import Link from "next/link";

type Movie = {
  id?: string;
  tmdbId?: string | null;
  title?: string;
  name?: string;
  poster?: string | null;
  poster_path?: string | null;
  year?: number | null;
};

export default function MovieCard({ movie }: { movie: Movie }) {
  const id = movie.id || movie.tmdbId;
  if (!id) return null;

  const image =
    movie.poster ||
    (movie.poster_path
      ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
      : "/images/logo.png");
  const title = movie.title || movie.name || "Untitled";

  return (
    <Link
      href={`/movie/${id}`}
      className="group block w-[42vw] max-w-[190px] shrink-0 snap-start sm:w-[27vw] sm:max-w-[210px] md:w-[190px]"
      aria-label={`View ${title}`}
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-[#171719] ring-1 ring-white/10 transition duration-300 group-hover:-translate-y-1 group-hover:ring-white/25 group-focus-visible:ring-2 group-focus-visible:ring-red-400">
        <Image
          src={image}
          alt={title}
          fill
          sizes="(max-width: 640px) 42vw, (max-width: 768px) 27vw, 190px"
          className="object-cover transition duration-500 group-hover:scale-[1.045]"
        />
      </div>
      <h3 className="mt-3 line-clamp-2 text-sm font-semibold text-white/90 transition group-hover:text-white md:text-base">
        {title}
      </h3>
      {movie.year && <p className="mt-1 text-xs text-white/45">{movie.year}</p>}
    </Link>
  );
}
