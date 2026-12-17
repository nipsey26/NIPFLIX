import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { requireAdmin } from "@/app/lib/admin";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ seasonId: string }> }
) {
  const admin = await requireAdmin();
  if ("error" in admin) {
    return NextResponse.json({ error: admin.error }, { status: admin.status });
  }

  const { seasonId } = await context.params;
  const existing = await prisma.tVSeason.findUnique({ where: { id: seasonId } });
  if (!existing) {
    return NextResponse.json({ error: "Season not found" }, { status: 404 });
  }
  const episodes = await prisma.episode.findMany({
    where: { seasonId },
    select: { id: true },
  });
  const verifiedMedia = episodes.length
    ? await prisma.mediaUpload.findMany({
    where: {
      episode: { seasonId },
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
  const body = await request.json();
  const seasonNumber =
    body.seasonNumber === undefined
      ? existing.seasonNumber
      : Number(body.seasonNumber);
  if (!Number.isInteger(seasonNumber) || seasonNumber < 0) {
    return NextResponse.json(
      { error: "Season number must be zero or a positive integer" },
      { status: 400 }
    );
  }

  try {
    const season = await prisma.tVSeason.update({
      where: { id: seasonId },
      data: {
        seasonNumber,
        title:
          typeof body.title === "string"
            ? body.title.slice(0, 300)
            : existing.title,
        description:
          typeof body.description === "string"
            ? body.description.slice(0, 5000)
            : existing.description,
        poster:
          typeof body.poster === "string"
            ? body.poster.slice(0, 2000)
            : existing.poster,
        releaseDate:
          typeof body.releaseDate === "string" && body.releaseDate
            ? new Date(body.releaseDate)
            : existing.releaseDate,
        published: Boolean(body.published) && canPublish,
        status: Boolean(body.published) && canPublish ? "PUBLISHED" : "DRAFT",
      },
    });
    return NextResponse.json(season);
  } catch {
    return NextResponse.json(
      { error: "Season could not be updated. Check its number." },
      { status: 409 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ seasonId: string }> }
) {
  const admin = await requireAdmin();
  if ("error" in admin) {
    return NextResponse.json({ error: admin.error }, { status: admin.status });
  }
  const { seasonId } = await context.params;
  await prisma.tVSeason.delete({ where: { id: seasonId } });
  return NextResponse.json({ success: true });
}
