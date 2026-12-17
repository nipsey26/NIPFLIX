import { NextResponse } from "next/server";
import { requireAdmin } from "@/app/lib/admin";
import { prisma } from "@/app/lib/prisma";
import { createVideo } from "@/app/lib/bunny";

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
        { error: "Title and associated movie are required" },
        { status: 400 }
      );
    }

    const movie = await prisma.movie.findUnique({
      where: { id: movieId },
    });
    if (!movie) {
      return NextResponse.json(
        { error: "Associated movie not found" },
        { status: 404 }
      );
    }

    const bunnyVideo = await createVideo(title);
    const guid = bunnyVideo.guid || bunnyVideo.id;
    if (!guid) {
      return NextResponse.json(
        { error: "Could not create Bunny video" },
        { status: 502 }
      );
    }

    await prisma.movie.update({
      where: { id: movieId },
      data: {
        bunnyVideoId: guid,
        bunnyGuid: guid,
        bunnyStatus: 0,
        sourceType: "bunny",
        available: false,
        published: false,
        videoUrl: null,
      },
    });

    return NextResponse.json({
      success: true,
      bunnyVideoId: guid,
      message: "Bunny slot created; upload an authorized video file next.",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to create Bunny video" },
      { status: 500 }
    );
  }
}
