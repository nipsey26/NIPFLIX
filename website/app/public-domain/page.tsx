import Image from "next/image";
import Link from "next/link";
import titles from "@/app/data/public-domain.json";

export default function PublicDomainPage() {
  return (
    <main className="-mt-24 min-h-screen bg-[#080808] px-5 pb-20 pt-28 text-white md:px-10">
      <section className="mx-auto max-w-[1500px]">
        <p className="text-xs font-bold uppercase tracking-[.3em] text-red-400">
          NIPFLIX Collection
        </p>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-tight tracking-[-.04em] md:text-6xl">
          Archive classics
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-white/55 md:text-lg">
          A dedicated collection of archive-sourced films and shorts. Playback
          is offered only for titles with an available source.
        </p>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {titles.map((title) => (
            <Link
              key={title.id}
              href={`/public-domain/${title.id}`}
              className="group"
            >
              <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-[#171719] ring-1 ring-white/10 transition duration-300 group-hover:-translate-y-1 group-hover:ring-white/25">
                <Image
                  src={title.poster}
                  alt={title.title}
                  fill
                  sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 16vw"
                  className="object-cover transition duration-500 group-hover:scale-[1.04]"
                />
              </div>
              <h2 className="mt-3 line-clamp-2 text-sm font-semibold text-white/90 transition group-hover:text-white md:text-base">
                {title.title}
              </h2>
              <p className="mt-1 text-xs text-white/45">
                {title.year} · {title.category}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
