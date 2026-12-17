import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { requireAdmin } from "@/app/lib/admin";

export async function POST(
  request: Request,
  context: { params: Promise<{ seasonId: string }> }
) {
  const admin = await requireAdmin();
  if ("error" in admin) {
    return NextResponse.json({ error: admin.error }, { status: admin.status });
  }
  const { seasonId } = await context.params;
  const season = await prisma.tVSeason.findUnique({ where: { id: seasonId } });
  if (!season) {
    return NextResponse.json({ error: "Season not found" }, { status: 404 });
  }

  const body = await request.json();
  const episodeNumber = Number(body.episodeNumber);
  if (!Number.isInteger(episodeNumber) || episodeNumber < 1) {
    return NextResponse.json(
      { error: "Episode number must be a positive integer" },
      { status: 400 }
    );
  }
  if (typeof body.title !== "string" || !body.title.trim()) {
    return NextResponse.json(
      { error: "Episode title is required" },
      { status: 400 }
    );
  }

  try {
    const episode = await prisma.episode.create({
      data: {
        seasonId,
        episodeNumber,
        title: body.title.trim().slice(0, 300),
        description:
          typeof body.description === "string"
            ? body.description.slice(0, 10000)
            : null,
        artwork:
          typeof body.artwork === "string"
            ? body.artwork.slice(0, 2000)
            : null,
        runtimeMinutes:
          Number.isInteger(Number(body.runtimeMinutes))
            ? Number(body.runtimeMinutes)
            : null,
        tmdbId:
          typeof body.tmdbId === "string" ? body.tmdbId.slice(0, 100) : null,
        releaseDate:
          typeof body.releaseDate === "string" && body.releaseDate
            ? new Date(body.releaseDate)
            : null,
        ageRating:
          typeof body.ageRating === "string"
            ? body.ageRating.slice(0, 20)
            : null,
        published: false,
        available: false,
        status: "DRAFT",
      },
    });
    return NextResponse.json(episode, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Episode could not be created. Check its episode number." },
      { status: 409 }
    );
  }
}
