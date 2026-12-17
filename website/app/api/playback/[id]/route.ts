import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUser } from "@/app/lib/auth";
import { hasVerifiedBunnySource } from "@/app/lib/media-security";
import { getAuthorizedPlaybackUrl } from "@/app/lib/playback";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Movie ID is required" }, { status: 400 });
  }

  const movie = await prisma.movie.findFirst({
    where: {
      id,
      published: true,
      available: true,
    },
  });

  if (!movie || !hasVerifiedBunnySource(movie)) {
    return NextResponse.json(
      { error: "Video unavailable" },
      { status: 404 }
    );
  }

  if (!movie.bunnyHlsUrl) {
    return NextResponse.json(
      { error: "Video unavailable" },
      { status: 404 }
    );
  }

  const playback = getAuthorizedPlaybackUrl(movie.bunnyHlsUrl);

  await prisma.movie.update({
    where: { id: movie.id },
    data: { views: { increment: 1 } },
  });

  return NextResponse.json({
    url: playback.url,
    expiresAt: playback.expiresAt,
    protection: playback.protection,
  });
}
