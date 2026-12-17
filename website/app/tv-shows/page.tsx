import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/app/lib/prisma";

export default async function TVShowsPage() {
  let shows: Awaited<ReturnType<typeof prisma.tVShow.findMany>> = [];
  let databaseUnavailable = false;
  try {
    shows = await prisma.tVShow.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
    });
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
          Series
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-white/50 md:text-base">
          Explore shows published to the NIPFLIX catalog.
        </p>

        {databaseUnavailable ? (
          <div className="mt-8 rounded-2xl border border-amber-200/15 bg-amber-200/[.06] p-5 text-sm text-amber-100/85">
            Series cannot be loaded until the existing catalog connection is available.
          </div>
        ) : shows.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-white/[.08] bg-white/[.025] px-6 py-14 text-center">
            <h2 className="text-xl font-semibold">No series have been published yet</h2>
            <p className="mt-2 text-sm text-white/50">
              Published shows will appear here when the catalog is ready.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {shows.map((show) => {
              const poster = show.poster || "/images/logo.png";
              return (
                <Link
                  key={show.id}
                  href={`/tv/${show.tmdbId || show.id}`}
                  className="group"
                >
                  <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-[#171719] ring-1 ring-white/10 transition group-hover:-translate-y-1 group-hover:ring-white/25">
                    <Image
                      src={poster}
                      alt={show.title}
                      fill
                      sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 16vw"
                      className="object-cover transition duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                  <h2 className="mt-3 line-clamp-2 text-sm font-semibold text-white/90 group-hover:text-white md:text-base">
                    {show.title}
                  </h2>
                  <p className="mt-1 text-xs text-white/45">
                    {[show.year, show.category].filter(Boolean).join(" · ")}
                  </p>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
