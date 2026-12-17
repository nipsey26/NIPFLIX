import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { requireAdmin } from "@/app/lib/admin";

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if ("error" in admin) {
    return NextResponse.json({ error: admin.error }, { status: admin.status });
  }

  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get("page") || 1));
  const pageSize = Math.min(50, Math.max(1, Number(url.searchParams.get("pageSize") || 12)));
  const search = url.searchParams.get("search")?.trim().slice(0, 100) || "";
  const published = url.searchParams.get("published");

  const where: Record<string, unknown> = {};
  if (search) where.title = { contains: search, mode: "insensitive" };
  if (published === "true") where.published = true;
  if (published === "false") where.published = false;

  const [items, total] = await Promise.all([
    prisma.tVShow.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        seasons: {
          orderBy: { seasonNumber: "asc" },
          include: { episodes: { orderBy: { episodeNumber: "asc" } } },
        },
      },
    }),
    prisma.tVShow.count({ where }),
  ]);

  return NextResponse.json({
    items,
    page,
    pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if ("error" in admin) {
    return NextResponse.json({ error: admin.error }, { status: admin.status });
  }

  const body = await request.json();
  if (typeof body.title !== "string" || !body.title.trim()) {
    return NextResponse.json(
      { error: "A valid TV show title is required" },
      { status: 400 }
    );
  }

  const genreIds = Array.isArray(body.genreIds)
    ? body.genreIds.filter((value: unknown): value is string => typeof value === "string").slice(0, 50)
    : [];

  const show = await prisma.$transaction(async (tx) => {
    const created = await tx.tVShow.create({
      data: {
        title: body.title.trim().slice(0, 300),
        description:
          typeof body.description === "string"
            ? body.description.slice(0, 10000)
            : null,
        poster:
          typeof body.poster === "string" ? body.poster.slice(0, 2000) : null,
        backdrop:
          typeof body.backdrop === "string" ? body.backdrop.slice(0, 2000) : null,
        trailerUrl:
          typeof body.trailerUrl === "string" ? body.trailerUrl.slice(0, 2000) : null,
        category:
          typeof body.category === "string" ? body.category.slice(0, 100) : null,
        year: Number.isInteger(Number(body.year)) ? Number(body.year) : null,
        ageRating:
          typeof body.ageRating === "string" ? body.ageRating.slice(0, 20) : null,
        published: false,
        status: "DRAFT",
        featured: Boolean(body.featured),
      },
    });

    if (genreIds.length) {
      await tx.tVShowGenre.createMany({
        data: genreIds.map((genreId: string) => ({ tvShowId: created.id, genreId })),
        skipDuplicates: true,
      });
    }

    return created;
  });

  return NextResponse.json(show, { status: 201 });
}
