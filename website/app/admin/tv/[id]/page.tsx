import { notFound } from "next/navigation";
import { prisma } from "@/app/lib/prisma";
import TVShowManager from "./TVShowManager";

export default async function TVShowEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const show = await prisma.tVShow.findUnique({
    where: { id },
    include: {
      genres: true,
      seasons: {
        orderBy: { seasonNumber: "asc" },
        include: {
          episodes: {
            orderBy: { episodeNumber: "asc" },
            include: { media: true },
          },
        },
      },
    },
  });
  if (!show) notFound();

  return (
    <main className="space-y-8">
      <header>
        <p className="text-sm font-black uppercase tracking-[0.35em] text-red-500">TV Show</p>
        <h1 className="mt-2 text-4xl font-black">{show.title}</h1>
      </header>

      <section className="rounded-2xl border border-white/10 bg-neutral-950 p-5">
        <h2 className="text-xl font-black">Seasons</h2>
        <div className="mt-5">
          <TVShowManager
            showId={show.id}
            published={show.published}
            initialTitle={show.title}
            initialDescription={show.description || ""}
            initialPoster={show.poster || ""}
            initialBackdrop={show.backdrop || ""}
            initialGenreIds={show.genres.map((relation) => relation.genreId)}
            initialSeasons={show.seasons.map((season) => ({
              id: season.id,
              seasonNumber: season.seasonNumber,
              title: season.title,
              episodes: season.episodes.map((episode) => ({
                id: episode.id,
                episodeNumber: episode.episodeNumber,
                title: episode.title,
                published: episode.published,
              })),
            }))}
          />
        </div>
      </section>
    </main>
  );
}
