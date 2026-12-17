"use client";

import Image from "next/image";
import Link from "next/link";

export default function MovieCard({ movie }: { movie: any }) {
  const id = movie.id || movie.tmdbId;
  if (!id) return null;

  const image =
    movie.poster ||
    (movie.poster_path
      ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
      : "/images/logo.png");
  const title = movie.title || movie.name || "Untitled";
  const isAvailable =
    movie.available === true &&
    movie.published === true;

  return (
    <Link
      href={`/movie/${id}`}
      className="group block min-w-[150px] snap-start md:min-w-[210px]"
      aria-label={`View ${title}`}
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-neutral-900 ring-1 ring-white/5 transition duration-300 group-hover:-translate-y-1 group-hover:ring-white/20">
        <Image
          src={image}
          alt={title}
          fill
          sizes="(max-width: 768px) 150px, 210px"
          className="object-cover transition duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/80 to-transparent" />
        {isAvailable && (
          <span className="absolute left-2 top-2 rounded-full bg-red-600 px-2 py-1 text-[10px] font-black uppercase tracking-wider">
            Available
          </span>
        )}
      </div>
      <h3 className="mt-3 line-clamp-2 text-sm font-bold text-white md:text-base">
        {title}
      </h3>
      {(movie.year || movie.vote_average) && (
        <p className="mt-1 text-xs text-gray-500">
          {movie.year || ""}
          {movie.year && movie.vote_average ? " · " : ""}
          {movie.vote_average ? `${Number(movie.vote_average).toFixed(1)} rating` : ""}
        </p>
      )}
    </Link>
  );
}
