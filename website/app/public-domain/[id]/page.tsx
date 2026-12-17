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
      <main className="flex min-h-[75svh] items-center justify-center bg-[#080808] px-5 text-center text-white">
        <div className="max-w-md">
          <p className="text-xs font-bold uppercase tracking-[.28em] text-red-400">
            NIPFLIX Collection
          </p>
          <h1 className="mt-4 text-3xl font-semibold">{title.title}</h1>
          <p className="mt-3 leading-6 text-white/55">
            Playback is not available for this title.
          </p>
          <Link
            href="/public-domain"
            className="mt-6 inline-flex min-h-11 items-center rounded-full border border-white/20 px-5 text-sm font-semibold transition hover:bg-white/10"
          >
            Back to the collection
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="-mt-24 min-h-screen bg-[#080808] px-5 pb-20 pt-28 text-white md:px-10">
      <section className="mx-auto max-w-[1500px]">
        <Link
          href="/public-domain"
          className="text-sm font-medium text-white/55 transition hover:text-white"
        >
          ← Archive classics
        </Link>
        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[260px_1fr]">
          <div className="relative mx-auto aspect-[2/3] w-full max-w-[260px] overflow-hidden rounded-2xl bg-[#171719]">
            <Image
              src={title.poster}
              alt={title.title}
              fill
              sizes="260px"
              className="object-cover"
            />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[.28em] text-red-400">
              Archive classic
            </p>
            <h1 className="mt-3 text-4xl font-semibold tracking-[-.04em] md:text-6xl">
              {title.title}
            </h1>
            <p className="mt-3 text-sm text-white/55">
              {title.year} · {title.category}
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
          </div>
        </div>
      </section>
    </main>
  );
}
