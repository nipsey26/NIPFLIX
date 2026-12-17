import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { requireAdmin } from "@/app/lib/admin";

// GET ALL MOVIES
export async function GET(request: Request) {
  try {

    const admin = await requireAdmin();

    if ("error" in admin) {
      return NextResponse.json(
        { error: admin.error },
        { status: admin.status }
      );
    }


    const url = new URL(request.url);
    const page = Math.max(1, Number(url.searchParams.get("page") || 1));
    const pageSize = Math.min(50, Math.max(1, Number(url.searchParams.get("pageSize") || 12)));
    const search = url.searchParams.get("search")?.trim().slice(0, 100) || "";
    const published = url.searchParams.get("published");
    const featured = url.searchParams.get("featured");

    const where: Record<string, unknown> = {};
    if (search) {
      where.title = { contains: search, mode: "insensitive" };
    }
    if (published === "true") where.published = true;
    if (published === "false") where.published = false;
    if (featured === "true") where.featured = true;

    const [movies, total] = await Promise.all([
      prisma.movie.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          genres: { include: { genre: true } },
          media: { select: { id: true, status: true, verifiedAt: true } },
        },
      }),
      prisma.movie.count({ where }),
    ]);

    return NextResponse.json({
      items: movies,
      page,
      pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    });

  } catch (error) {

    console.error(error);

    return NextResponse.json(
      { error: "Failed to load movies" },
      { status: 500 }
    );
  }
}


// CREATE MOVIE
export async function POST(request: Request) {
  try {

    const admin = await requireAdmin();

    if ("error" in admin) {
      return NextResponse.json(
        { error: admin.error },
        { status: admin.status }
      );
    }


    const body = await request.json();
    if (
      typeof body.title !== "string" ||
      !body.title.trim()
    ) {
      return NextResponse.json(
        { error: "A valid movie title is required" },
        { status: 400 }
      );
    }

    const genreIds = Array.isArray(body.genreIds)
      ? body.genreIds.filter((value: unknown): value is string => typeof value === "string").slice(0, 50)
      : [];
    const people = Array.isArray(body.people)
      ? body.people
          .filter((person: unknown) =>
            typeof person === "object" &&
            person !== null &&
            typeof (person as { personId?: unknown }).personId === "string"
          )
          .slice(0, 100)
      : [];

    const movie = await prisma.$transaction(async (tx) => {
      const created = await tx.movie.create({
        data: {
        title: body.title.trim().slice(0, 300),
        description:
          typeof body.description === "string"
            ? body.description.slice(0, 10000)
            : "",
        poster:
          typeof body.poster === "string" && body.poster.startsWith("/")
            ? body.poster.slice(0, 2000)
            : "/images/logo.png",
        backdrop:
          typeof body.backdrop === "string"
            ? body.backdrop.slice(0, 2000)
            : null,
        trailerUrl:
          typeof body.trailerUrl === "string"
            ? body.trailerUrl.slice(0, 2000)
            : null,
        category:
          typeof body.category === "string"
            ? body.category.slice(0, 100)
            : null,
        videoUrl: null,
        year: body.year ? Number(body.year) : null,
        tmdbId:
          typeof body.tmdbId === "string"
            ? body.tmdbId.slice(0, 100)
            : null,
        sourceType: "manual",
        available: false,
        featured: body.featured ?? false,
        published: false,
        status: "DRAFT",
        releaseDate:
          typeof body.releaseDate === "string" && body.releaseDate
            ? new Date(body.releaseDate)
            : null,
        runtimeMinutes:
          Number.isInteger(Number(body.runtimeMinutes)) && Number(body.runtimeMinutes) >= 0
            ? Number(body.runtimeMinutes)
            : null,
        ageRating:
          typeof body.ageRating === "string"
            ? body.ageRating.slice(0, 20)
            : null,
        },
      });

      if (genreIds.length) {
        await tx.movieGenre.createMany({
          data: genreIds.map((genreId: string) => ({ movieId: created.id, genreId })),
          skipDuplicates: true,
        });
      }

      for (const person of people) {
        await tx.moviePerson.create({
          data: {
            movieId: created.id,
            personId: person.personId,
            role: typeof person.role === "string" ? person.role.slice(0, 100) : "Cast",
            characterName:
              typeof person.characterName === "string"
                ? person.characterName.slice(0, 200)
                : null,
            billingOrder:
              Number.isInteger(person.billingOrder) ? person.billingOrder : null,
          },
        });
      }

      return created;
    });


    return NextResponse.json(movie);


  } catch (error) {

    console.error(error);

    return NextResponse.json(
      { error: "Failed to create movie" },
      { status: 500 }
    );
  }
}