import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { requireAdmin } from "@/app/lib/admin";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if ("error" in admin) {
    return NextResponse.json({ error: admin.error }, { status: admin.status });
  }
  const { id } = await context.params;
  const show = await prisma.tVShow.findUnique({
    where: { id },
    include: {
      genres: { include: { genre: true } },
      seasons: {
        orderBy: { seasonNumber: "asc" },
        include: {
          episodes: {
            orderBy: { episodeNumber: "asc" },
            include: { media: true, people: true },
          },
        },
      },
    },
  });
  if (!show) {
    return NextResponse.json({ error: "TV show not found" }, { status: 404 });
  }
  return NextResponse.json(show);
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if ("error" in admin) {
    return NextResponse.json({ error: admin.error }, { status: admin.status });
  }
  const { id } = await context.params;
  const body = await request.json();
  const existing = await prisma.tVShow.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "TV show not found" }, { status: 404 });
  }
  const episodes = await prisma.episode.findMany({
    where: { season: { tvShowId: id } },
    select: { id: true },
  });
  const verifiedMedia = episodes.length
    ? await prisma.mediaUpload.findMany({
    where: {
      episode: {
        season: { tvShowId: id },
      },
      status: "READY",
      verifiedAt: { not: null },
      episodeId: { in: episodes.map((episode) => episode.id) },
    },
    select: { episodeId: true },
  })
    : [];
  const verifiedEpisodeIds = new Set(
    verifiedMedia.map((media) => media.episodeId)
  );
  const canPublish =
    episodes.length > 0 &&
    episodes.every((episode) => verifiedEpisodeIds.has(episode.id));

  const genreIds = Array.isArray(body.genreIds)
    ? body.genreIds.filter((value: unknown): value is string =>
        typeof value === "string"
      ).slice(0, 50)
    : null;

  const show = await prisma.$transaction(async (tx) => {
    const updated = await tx.tVShow.update({
      where: { id },
      data: {
      title:
        typeof body.title === "string" && body.title.trim()
          ? body.title.trim().slice(0, 300)
          : existing.title,
      description:
        typeof body.description === "string"
          ? body.description.slice(0, 10000)
          : existing.description,
      poster:
        typeof body.poster === "string"
          ? body.poster.slice(0, 2000)
          : existing.poster,
      backdrop:
        typeof body.backdrop === "string"
          ? body.backdrop.slice(0, 2000)
          : existing.backdrop,
      trailerUrl:
        typeof body.trailerUrl === "string"
          ? body.trailerUrl.slice(0, 2000)
          : existing.trailerUrl,
      category:
        typeof body.category === "string"
          ? body.category.slice(0, 100)
          : existing.category,
      year:
        body.year !== undefined ? Number(body.year) : existing.year,
      ageRating:
        typeof body.ageRating === "string"
          ? body.ageRating.slice(0, 20)
          : existing.ageRating,
      featured: Boolean(body.featured),
      published: Boolean(body.published) && canPublish,
      status: Boolean(body.published) && canPublish ? "PUBLISHED" : "DRAFT",
      },
    });
    if (genreIds) {
      await tx.tVShowGenre.deleteMany({ where: { tvShowId: id } });
      await tx.tVShowGenre.createMany({
        data: genreIds.map((genreId: string) => ({ tvShowId: id, genreId })),
        skipDuplicates: true,
      });
    }
    return updated;
  });

  return NextResponse.json(show);
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if ("error" in admin) {
    return NextResponse.json({ error: admin.error }, { status: admin.status });
  }
  const { id } = await context.params;
  await prisma.tVShow.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
