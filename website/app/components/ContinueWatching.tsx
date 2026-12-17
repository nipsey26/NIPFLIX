"use client";

import Image from "next/image";
import Link from "next/link";

type ProgressItem = {
  id: string;
  mediaId: string;
  mediaType: string;
  title: string;
  posterPath: string | null;
  progress: number;
};

export default function ContinueWatching({
  items = [],
}: {
  items?: ProgressItem[];
}) {
  if (!items.length) return null;

  return (
    <section
      className="mb-12 px-5 md:mb-16 md:px-12"
      aria-label="Continue watching"
    >
      <h2 className="mb-4 text-xl font-semibold tracking-tight md:text-2xl">
        Continue watching
      </h2>
      <div className="scrollbar-hide flex snap-x gap-3 overflow-x-auto overscroll-x-contain pb-3 md:gap-4">
        {items.map((item) => {
          const poster = item.posterPath?.startsWith("http")
            ? item.posterPath
            : item.posterPath
              ? `https://image.tmdb.org/t/p/w500${item.posterPath}`
              : "/images/logo.png";
          const progress = Math.min(100, Math.max(0, item.progress * 100));
          const isTv = item.mediaType.toUpperCase() === "TV";

          return (
            <Link
              key={item.id}
              href={isTv ? `/tv/${item.mediaId}` : `/player/${item.mediaId}`}
              className="group w-[42vw] max-w-[190px] shrink-0 snap-start"
            >
              <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-[#171719] ring-1 ring-white/10">
                <Image
                  src={poster}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 42vw, 190px"
                  className="object-cover transition duration-500 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-x-0 bottom-0 h-1 bg-white/30">
                  <div
                    className="h-full bg-red-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
              <h3 className="mt-3 truncate text-sm font-semibold text-white/85">
                {item.title}
              </h3>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
