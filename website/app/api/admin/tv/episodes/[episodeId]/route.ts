import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { requireAdmin } from "@/app/lib/admin";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ episodeId: string }> }
) {
  const admin = await requireAdmin();
  if ("error" in admin) {
    return NextResponse.json({ error: admin.error }, { status: admin.status });
  }
  const { episodeId } = await context.params;
  const existing = await prisma.episode.findUnique({ where: { id: episodeId } });
  if (!existing) {
    return NextResponse.json({ error: "Episode not found" }, { status: 404 });
  }
  const body = await request.json();
  const episodeNumber =
    body.episodeNumber === undefined
      ? existing.episodeNumber
      : Number(body.episodeNumber);
  if (!Number.isInteger(episodeNumber) || episodeNumber < 1) {
    return NextResponse.json(
      { error: "Episode number must be a positive integer" },
      { status: 400 }
    );
  }

  const verifiedMedia = await prisma.mediaUpload.findFirst({
    where: {
      episodeId,
      status: "READY",
      verifiedAt: { not: null },
    },
  });
  const canPublish = Boolean(verifiedMedia);

  try {
    const episode = await prisma.episode.update({
      where: { id: episodeId },
      data: {
        episodeNumber,
        title:
          typeof body.title === "string"
            ? body.title.trim().slice(0, 300)
            : existing.title,
        description:
          typeof body.description === "string"
            ? body.description.slice(0, 10000)
            : existing.description,
        artwork:
          typeof body.artwork === "string"
            ? body.artwork.slice(0, 2000)
            : existing.artwork,
        runtimeMinutes:
          body.runtimeMinutes !== undefined
            ? Number(body.runtimeMinutes)
            : existing.runtimeMinutes,
        releaseDate:
          typeof body.releaseDate === "string" && body.releaseDate
            ? new Date(body.releaseDate)
            : existing.releaseDate,
        ageRating:
          typeof body.ageRating === "string"
            ? body.ageRating.slice(0, 20)
            : existing.ageRating,
        published: Boolean(body.published) && canPublish,
        available: canPublish,
        status:
          Boolean(body.published) && canPublish ? "PUBLISHED" : "DRAFT",
      },
    });
    return NextResponse.json(episode);
  } catch {
    return NextResponse.json(
      { error: "Episode could not be updated. Check its episode number." },
      { status: 409 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ episodeId: string }> }
) {
  const admin = await requireAdmin();
  if ("error" in admin) {
    return NextResponse.json({ error: admin.error }, { status: admin.status });
  }
  const { episodeId } = await context.params;
  await prisma.episode.delete({ where: { id: episodeId } });
  return NextResponse.json({ success: true });
}
