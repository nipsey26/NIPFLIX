import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { requireAdmin } from "@/app/lib/admin";
import { canPublishMovie } from "@/app/lib/media-security";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    if ("error" in admin) {
      return NextResponse.json(
        { error: admin.error },
        { status: admin.status }
      );
    }

    const { id } = await context.params;
    const existing = await prisma.movie.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Movie not found" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const verifiedUpload = await prisma.mediaUpload.findFirst({
      where: {
        movieId: id,
        status: "READY",
        verifiedAt: { not: null },
      },
    });
    const canPublish =
      canPublishMovie(existing) &&
      Boolean(verifiedUpload);

    const genreIds = Array.isArray(body.genreIds)
      ? body.genreIds.filter((value: unknown): value is string =>
          typeof value === "string"
        ).slice(0, 50)
      : null;
    const people = Array.isArray(body.people) ? body.people : null;

    const movie = await prisma.$transaction(async (tx) => {
      const updated = await tx.movie.update({
        where: { id },
        data: {
        title:
          typeof body.title === "string" && body.title.trim()
            ? body.title.trim().slice(0, 300)
            : existing.title,
        description:
          typeof body.description === "string"
            ? body.description.slice(0, 10000)
            : "",
        poster:
          typeof body.poster === "string"
            ? body.poster.slice(0, 2000)
            : existing.poster,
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
        year:
          body.year !== undefined && body.year !== null && body.year !== ""
            ? Number(body.year)
            : null,
        available: canPublish,
        featured: Boolean(body.featured),
        published: Boolean(body.published) && canPublish,
        status: Boolean(body.published) && canPublish ? "PUBLISHED" : "DRAFT",
        releaseDate:
          typeof body.releaseDate === "string" && body.releaseDate
            ? new Date(body.releaseDate)
            : existing.releaseDate,
        runtimeMinutes:
          body.runtimeMinutes !== undefined
            ? Number(body.runtimeMinutes)
            : existing.runtimeMinutes,
        ageRating:
          typeof body.ageRating === "string"
            ? body.ageRating.slice(0, 20)
            : existing.ageRating,
        },
      });

      if (genreIds) {
        await tx.movieGenre.deleteMany({ where: { movieId: id } });
        await tx.movieGenre.createMany({
          data: genreIds.map((genreId: string) => ({ movieId: id, genreId })),
          skipDuplicates: true,
        });
      }

      if (people) {
        await tx.moviePerson.deleteMany({ where: { movieId: id } });
        for (const person of people) {
          if (
            typeof person === "object" &&
            person !== null &&
            typeof (person as { personId?: unknown }).personId === "string"
          ) {
            await tx.moviePerson.create({
              data: {
                movieId: id,
                personId: (person as { personId: string }).personId,
                role:
                  typeof (person as { role?: unknown }).role === "string"
                    ? (person as { role: string }).role.slice(0, 100)
                    : "Cast",
                characterName:
                  typeof (person as { characterName?: unknown }).characterName === "string"
                    ? (person as { characterName: string }).characterName.slice(0, 200)
                    : null,
                billingOrder:
                  Number.isInteger((person as { billingOrder?: unknown }).billingOrder)
                    ? ((person as { billingOrder: number }).billingOrder)
                    : null,
              },
            });
          }
        }
      }

      return updated;
    });

    return NextResponse.json({ success: true, movie });
  } catch {
    return NextResponse.json(
      { error: "Could not update movie" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    if ("error" in admin) {
      return NextResponse.json(
        { error: admin.error },
        { status: admin.status }
      );
    }

    const { id } = await context.params;
    await prisma.movie.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Could not delete movie" },
      { status: 500 }
    );
  }
}
