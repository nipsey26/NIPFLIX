import { NextResponse } from "next/server";
import { createVideo } from "@/app/lib/bunny";
import { requireAdmin } from "@/app/lib/admin";
import { prisma } from "@/app/lib/prisma";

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
    const title =
      typeof body.title === "string" ? body.title.trim().slice(0, 300) : "";
    const movieId =
      typeof body.movieId === "string" ? body.movieId.trim() : "";

    if (!title || !movieId) {
      return NextResponse.json(
        { error: "Video title and associated movie are required" },
        { status: 400 }
      );
    }

    const movie = await prisma.movie.findUnique({ where: { id: movieId } });
    if (!movie) {
      return NextResponse.json(
        { error: "Associated movie not found" },
        { status: 404 }
      );
    }

    const video = await createVideo(title);
    const guid = video.guid || video.id;
    if (!guid) {
      return NextResponse.json(
        { error: "Could not create Bunny video" },
        { status: 502 }
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.mediaUpload.upsert({
        where: {
          provider_providerVideoId: {
            provider: "BUNNY",
            providerVideoId: guid,
          },
        },
        update: {
          movieId,
          status: "PENDING",
          providerStatus: 0,
          verifiedAt: null,
        },
        create: {
          provider: "BUNNY",
          providerVideoId: guid,
          providerGuid: guid,
          movieId,
          status: "PENDING",
          providerStatus: 0,
        },
      });
      await tx.movie.update({
        where: { id: movieId },
        data: {
          bunnyVideoId: guid,
          bunnyGuid: guid,
          bunnyStatus: 0,
          available: false,
          published: false,
          videoUrl: null,
        },
      });
    });

    return NextResponse.json({
      success: true,
      video,
    });


  } catch (error) {

    console.error(
      "BUNNY UPLOAD ERROR:",
      error
    );


    return NextResponse.json(
      {
        error: "Could not create Bunny video",
      },
      {
        status:500,
      }
    );

  }
}