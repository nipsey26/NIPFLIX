import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUser } from "@/app/lib/auth";
import { resolveOwnedProfile } from "@/app/lib/profile-security";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const mediaId =
      typeof body.mediaId === "string" ? body.mediaId.trim() : "";
    const title =
      typeof body.title === "string" ? body.title.trim().slice(0, 300) : "";
    const mediaType =
      typeof body.mediaType === "string"
        ? body.mediaType.trim().toUpperCase().slice(0, 20)
        : "";
    const numericProgress = Number(body.progress);

    if (!mediaId || !title || !mediaType || !Number.isFinite(numericProgress)) {
      return NextResponse.json(
        { error: "Invalid watch progress data" },
        { status: 400 }
      );
    }

    const progress = Math.min(1, Math.max(0, numericProgress));

    const cookieStore = await cookies();
    const requestedProfileId =
      body.profileId === undefined
        ? cookieStore.get("active-profile")?.value ?? null
        : body.profileId;
    const ownedProfile =
      requestedProfileId === null
        ? null
        : await resolveOwnedProfile(user.id, requestedProfileId);
    if (ownedProfile === undefined) {
      return NextResponse.json(
        { error: "Profile not found" },
        { status: 404 }
      );
    }
    const profileId = ownedProfile?.id ?? null;
    const seasonNumber =
      typeof body.seasonNumber === "number" ? body.seasonNumber : null;
    const episodeNumber =
      typeof body.episodeNumber === "number" ? body.episodeNumber : null;

    const existing = await prisma.watchProgress.findFirst({
      where: {
        userId: user.id,
        profileId,
        mediaId,
        mediaType,
        seasonNumber,
        episodeNumber,
      },
    });

    const watch = existing
      ? await prisma.watchProgress.update({
          where: { id: existing.id },
          data: {
        title,
        posterPath:
          typeof body.posterPath === "string"
            ? body.posterPath.slice(0, 2000)
            : null,
        overview:
          typeof body.overview === "string"
            ? body.overview.slice(0, 5000)
            : null,
        progress,
          },
        })
      : await prisma.watchProgress.create({
          data: {
        userId: user.id,
        profileId,
        mediaId,
        mediaType,
        seasonNumber,
        episodeNumber,
        title,
        posterPath:
          typeof body.posterPath === "string"
            ? body.posterPath.slice(0, 2000)
            : null,
            overview:
              typeof body.overview === "string"
                ? body.overview.slice(0, 5000)
                : null,
            progress,
          },
        });

    return NextResponse.json({
      id: watch.id,
      progress: watch.progress,
      updatedAt: watch.updatedAt,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not save progress" },
      { status: 500 }
    );
  }
}
