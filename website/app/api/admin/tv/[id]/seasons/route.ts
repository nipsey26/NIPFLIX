import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { requireAdmin } from "@/app/lib/admin";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if ("error" in admin) {
    return NextResponse.json({ error: admin.error }, { status: admin.status });
  }

  const { id } = await context.params;
  const show = await prisma.tVShow.findUnique({ where: { id } });
  if (!show) {
    return NextResponse.json({ error: "TV show not found" }, { status: 404 });
  }

  const body = await request.json();
  const seasonNumber = Number(body.seasonNumber);
  if (!Number.isInteger(seasonNumber) || seasonNumber < 0) {
    return NextResponse.json(
      { error: "Season number must be zero or a positive integer" },
      { status: 400 }
    );
  }

  try {
    const season = await prisma.tVSeason.create({
      data: {
        tvShowId: id,
        seasonNumber,
        title:
          typeof body.title === "string" ? body.title.slice(0, 300) : null,
        description:
          typeof body.description === "string"
            ? body.description.slice(0, 5000)
            : null,
        poster:
          typeof body.poster === "string" ? body.poster.slice(0, 2000) : null,
        tmdbId:
          typeof body.tmdbId === "string" ? body.tmdbId.slice(0, 100) : null,
        releaseDate:
          typeof body.releaseDate === "string" && body.releaseDate
            ? new Date(body.releaseDate)
            : null,
        published: false,
        status: "DRAFT",
      },
    });
    return NextResponse.json(season, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Season could not be created. Check the season number." },
      { status: 409 }
    );
  }
}
