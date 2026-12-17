import Image from "next/image";
import Link from "next/link";
import titles from "@/app/data/public-domain.json";

export default function PublicDomainPage() {
  const verified = titles.filter((title) => title.verified);
  const awaiting = titles.filter((title) => !title.verified);

  return (
    <main className="min-h-screen px-5 pb-16 pt-28 md:px-10">
      <section className="mx-auto max-w-[1500px]">
        <p className="text-xs font-black uppercase tracking-[0.35em] text-red-500">
          NIPFLIX Classics
        </p>
        <h1 className="mt-3 max-w-3xl text-4xl font-black leading-tight md:text-6xl">
          Public-domain cinema
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-gray-400 md:text-lg">
          A curated catalogue of archive-backed films and educational shorts.
          Entries marked verified have been matched to an Internet Archive item
          with public-domain metadata and browser playback.
        </p>

        <div className="mt-10 flex flex-wrap gap-3 text-sm">
          <span className="rounded-full border border-green-500/25 bg-green-500/10 px-4 py-2 text-green-300">
            {verified.length} verified
          </span>
          <span className="rounded-full border border-white/10 px-4 py-2 text-gray-400">
            {awaiting.length} awaiting final rights review
          </span>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {titles.map((title) => (
            <article key={title.id} className="group">
              <Link
                href={title.verified ? `/public-domain/${title.id}` : title.sourceUrl}
                target={title.verified ? undefined : "_blank"}
                rel={title.verified ? undefined : "noopener noreferrer"}
                className="block"
              >
                <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-neutral-900 ring-1 ring-white/5 transition group-hover:-translate-y-1 group-hover:ring-white/20">
                  <Image
                    src={title.poster}
                    alt={title.title}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 16vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/80 to-transparent" />
                  <span
                    className={`absolute left-2 top-2 rounded-full px-2 py-1 text-[10px] font-black uppercase ${
                      title.verified
                        ? "bg-green-600 text-white"
                        : "bg-yellow-500 text-black"
                    }`}
                  >
                    {title.verified ? "Verified" : "Review"}
                  </span>
                </div>
                <h2 className="mt-3 line-clamp-2 text-sm font-bold md:text-base">
                  {title.title}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  {title.year} · {title.category}
                </p>
              </Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
