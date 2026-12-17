import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { requireAdmin } from "@/app/lib/admin";
import {
  createVideo,
  uploadVideo,
  getVideoDetails,
} from "@/app/lib/bunny";
import { validateVideoFile } from "@/app/lib/upload-validation";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    if ("error" in admin) {
      return NextResponse.json(
        { error: admin.error },
        { status: admin.status }
      );
    }

    const { id } = await params;
    const movie = await prisma.movie.findUnique({ where: { id } });
    if (!movie) {
      return NextResponse.json(
        { error: "Movie not found" },
        { status: 404 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;
    const validationError = validateVideoFile(file);
    if (validationError) {
      return NextResponse.json(
        { error: validationError },
        { status: 400 }
      );
    }

    const bunnyVideo = await createVideo(movie.title);
    const guid = bunnyVideo.guid || bunnyVideo.id;
    if (!guid) {
      return NextResponse.json(
        { error: "Could not create Bunny video" },
        { status: 502 }
      );
    }

    await uploadVideo(guid, Buffer.from(await file.arrayBuffer()));
    const details = await getVideoDetails(guid);
    const verified = details.status === 4;

    const updatedMovie = await prisma.$transaction(async (tx) => {
      await tx.mediaUpload.upsert({
        where: {
          provider_providerVideoId: {
            provider: "BUNNY",
            providerVideoId: guid,
          },
        },
        update: {
          status: verified ? "READY" : "PROCESSING",
          providerStatus: details.status ?? null,
          hlsUrl: `https://vz-${process.env.BUNNY_STREAM_LIBRARY_ID}.b-cdn.net/${guid}/playlist.m3u8`,
          thumbnailUrl:
            details.thumbnailFileName
              ? `https://vz-${process.env.BUNNY_STREAM_LIBRARY_ID}.b-cdn.net/${guid}/${details.thumbnailFileName}`
              : null,
          previewUrl:
            details.previewFileName
              ? `https://vz-${process.env.BUNNY_STREAM_LIBRARY_ID}.b-cdn.net/${guid}/${details.previewFileName}`
              : null,
          verifiedAt: verified ? new Date() : null,
          movieId: id,
        },
        create: {
          provider: "BUNNY",
          providerVideoId: guid,
          providerGuid: guid,
          status: verified ? "READY" : "PROCESSING",
          providerStatus: details.status ?? null,
          hlsUrl: `https://vz-${process.env.BUNNY_STREAM_LIBRARY_ID}.b-cdn.net/${guid}/playlist.m3u8`,
          thumbnailUrl:
            details.thumbnailFileName
              ? `https://vz-${process.env.BUNNY_STREAM_LIBRARY_ID}.b-cdn.net/${guid}/${details.thumbnailFileName}`
              : null,
          previewUrl:
            details.previewFileName
              ? `https://vz-${process.env.BUNNY_STREAM_LIBRARY_ID}.b-cdn.net/${guid}/${details.previewFileName}`
              : null,
          verifiedAt: verified ? new Date() : null,
          movieId: id,
        },
      });

      return tx.movie.update({
        where: { id },
        data: {
        bunnyVideoId: guid,
        bunnyGuid: guid,
        bunnyStatus: details.status ?? null,
        bunnyLength: details.length ?? null,
        bunnyThumbnail:
          details.thumbnailFileName
            ? `https://vz-${process.env.BUNNY_STREAM_LIBRARY_ID}.b-cdn.net/${guid}/${details.thumbnailFileName}`
            : null,
        bunnyPreview:
          details.previewFileName
            ? `https://vz-${process.env.BUNNY_STREAM_LIBRARY_ID}.b-cdn.net/${guid}/${details.previewFileName}`
            : null,
        bunnyHlsUrl:
          `https://vz-${process.env.BUNNY_STREAM_LIBRARY_ID}.b-cdn.net/${guid}/playlist.m3u8`,
        bunnyMp4Url: null,
        videoUrl:
          verified
            ? `https://vz-${process.env.BUNNY_STREAM_LIBRARY_ID}.b-cdn.net/${guid}/playlist.m3u8`
            : null,
        sourceType: "bunny",
        available: verified,
          published: false,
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
