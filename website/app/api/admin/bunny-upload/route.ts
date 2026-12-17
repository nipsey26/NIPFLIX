import { NextResponse } from "next/server";
import { requireAdmin } from "@/app/lib/admin";
import { prisma } from "@/app/lib/prisma";
import {
  createVideo,
  uploadVideo,
  getVideoDetails,
} from "@/app/lib/bunny";
import { validateVideoFile } from "@/app/lib/upload-validation";

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    if ("error" in admin) {
      return NextResponse.json(
        { error: admin.error },
        { status: admin.status }
      );
    }

    const formData = await request.formData();
    const title = String(formData.get("title") || "").trim().slice(0, 300);
    const movieId = String(formData.get("movieId") || "").trim();
    const file = formData.get("file") as File;

    if (!title || !movieId || !file) {
      return NextResponse.json(
        { error: "Title, associated movie, and video file are required" },
        { status: 400 }
      );
    }

    const validationError = validateVideoFile(file);
    if (validationError) {
      return NextResponse.json(
        { error: validationError },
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
    const videoId = bunnyVideo.guid || bunnyVideo.id;
    if (!videoId) {
      return NextResponse.json(
        { error: "Could not create Bunny video" },
        { status: 502 }
      );
    }

    await uploadVideo(
      videoId,
      Buffer.from(await file.arrayBuffer())
    );

    const details = await getVideoDetails(videoId);
    const verified = details.status === 4;

    const updatedMovie = await prisma.$transaction(async (tx) => {
      await tx.mediaUpload.upsert({
        where: {
          provider_providerVideoId: {
            provider: "BUNNY",
            providerVideoId: videoId,
          },
        },
        update: {
          status: verified ? "READY" : "PROCESSING",
          providerStatus: details.status ?? null,
          hlsUrl: `https://vz-${process.env.BUNNY_STREAM_LIBRARY_ID}.b-cdn.net/${videoId}/playlist.m3u8`,
          thumbnailUrl:
            details.thumbnailFileName
              ? `https://vz-${process.env.BUNNY_STREAM_LIBRARY_ID}.b-cdn.net/${videoId}/${details.thumbnailFileName}`
              : null,
          verifiedAt: verified ? new Date() : null,
          movieId,
        },
        create: {
          provider: "BUNNY",
          providerVideoId: videoId,
          providerGuid: videoId,
          status: verified ? "READY" : "PROCESSING",
          providerStatus: details.status ?? null,
          hlsUrl: `https://vz-${process.env.BUNNY_STREAM_LIBRARY_ID}.b-cdn.net/${videoId}/playlist.m3u8`,
          thumbnailUrl:
            details.thumbnailFileName
              ? `https://vz-${process.env.BUNNY_STREAM_LIBRARY_ID}.b-cdn.net/${videoId}/${details.thumbnailFileName}`
              : null,
          verifiedAt: verified ? new Date() : null,
          movieId,
        },
      });

      return tx.movie.update({
        where: { id: movieId },
        data: {
        sourceType: "bunny",
        available: verified,
        published: false,
        bunnyVideoId: videoId,
        bunnyGuid: videoId,
        bunnyStatus: details.status ?? null,
        bunnyLength: details.length ?? null,
        bunnyThumbnail:
          details.thumbnailFileName
            ? `https://vz-${process.env.BUNNY_STREAM_LIBRARY_ID}.b-cdn.net/${videoId}/${details.thumbnailFileName}`
            : null,
        bunnyHlsUrl:
          `https://vz-${process.env.BUNNY_STREAM_LIBRARY_ID}.b-cdn.net/${videoId}/playlist.m3u8`,
        bunnyMp4Url: null,
          videoUrl:
          verified
            ? `https://vz-${process.env.BUNNY_STREAM_LIBRARY_ID}.b-cdn.net/${videoId}/playlist.m3u8`
            : null,
        },
      });
    });

    return NextResponse.json({
      success: true,
      movie: updatedMovie,
      verified,
    });
  } catch {
    return NextResponse.json(
      { error: "Upload failed" },
      { status: 500 }
    );
  }
}
