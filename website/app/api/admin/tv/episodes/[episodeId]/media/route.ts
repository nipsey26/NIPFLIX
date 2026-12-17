import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { requireAdmin } from "@/app/lib/admin";
import { validateVideoFile } from "@/app/lib/upload-validation";
import {
  createVideo,
  uploadVideo,
  getVideoDetails,
} from "@/app/lib/bunny";

export async function POST(
  request: Request,
  context: { params: Promise<{ episodeId: string }> }
) {
  const admin = await requireAdmin();
  if ("error" in admin) {
    return NextResponse.json({ error: admin.error }, { status: admin.status });
  }

  const { episodeId } = await context.params;
  const episode = await prisma.episode.findUnique({ where: { id: episodeId } });
  if (!episode) {
    return NextResponse.json({ error: "Episode not found" }, { status: 404 });
  }

  const formData = await request.formData();
  const file = formData.get("file") as File;
  const validationError = validateVideoFile(file);
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  const bunnyVideo = await createVideo(episode.title);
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

  const upload = await prisma.$transaction(async (tx) => {
    const media = await tx.mediaUpload.upsert({
      where: {
        provider_providerVideoId: {
          provider: "BUNNY",
          providerVideoId: guid,
        },
      },
      update: {
        episodeId,
        status: verified ? "READY" : "PROCESSING",
        providerStatus: details.status ?? null,
        hlsUrl:
          `https://vz-${process.env.BUNNY_STREAM_LIBRARY_ID}.b-cdn.net/${guid}/playlist.m3u8`,
        verifiedAt: verified ? new Date() : null,
      },
      create: {
        provider: "BUNNY",
        providerVideoId: guid,
        providerGuid: guid,
        episodeId,
        status: verified ? "READY" : "PROCESSING",
        providerStatus: details.status ?? null,
        hlsUrl:
          `https://vz-${process.env.BUNNY_STREAM_LIBRARY_ID}.b-cdn.net/${guid}/playlist.m3u8`,
        verifiedAt: verified ? new Date() : null,
      },
    });

    await tx.episode.update({
      where: { id: episodeId },
      data: {
        available: verified,
        published: false,
        status: "DRAFT",
      },
    });

    return media;
  });

  return NextResponse.json({ success: true, upload, verified });
}
