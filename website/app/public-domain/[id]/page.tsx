import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import titles from "@/app/data/public-domain.json";

export default async function PublicDomainTitlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const title = titles.find((item) => item.id === id);

  if (!title) notFound();
  if (!title.verified) {
    return (
      <main className="flex min-h-screen items-center justify-center px-5 text-center">
        <div>
          <h1 className="text-3xl font-black">{title.title}</h1>
          <p className="mt-3 text-gray-400">
            This title still requires final rights review and is not marked playable.
          </p>
          <Link
            href={title.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-block rounded-xl border border-white/15 px-5 py-3 font-bold"
          >
            View archive record
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-5 pb-16 pt-28 md:px-10">
      <section className="mx-auto max-w-[1500px]">
        <Link href="/public-domain" className="text-sm font-bold text-gray-400 hover:text-white">
          ← Public-domain catalogue
        </Link>
        <div className="mt-6 grid gap-8 lg:grid-cols-[240px_1fr]">
          <div className="relative aspect-[2/3] overflow-hidden rounded-2xl bg-neutral-900">
            <Image src={title.poster} alt={title.title} fill sizes="240px" className="object-cover" />
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.35em] text-green-400">
              Verified public-domain source
            </p>
            <h1 className="mt-3 text-4xl font-black md:text-6xl">{title.title}</h1>
            <p className="mt-3 text-gray-400">
              {title.year} · {title.category} · {title.rights}
            </p>
            <div className="mt-8 aspect-video overflow-hidden rounded-2xl border border-white/10 bg-black">
              <iframe
                src={title.embedUrl}
                title={title.title}
                className="h-full w-full"
                allow="autoplay; fullscreen; encrypted-media"
                allowFullScreen
              />
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href={title.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-white/15 px-5 py-3 font-bold"
              >
                Rights and source record
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
