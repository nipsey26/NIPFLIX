import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/app/lib/prisma";
import { verifyAuthenticatedSession } from "@/app/lib/auth";
import { resolveOwnedProfile } from "@/app/lib/profile-security";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const session = cookieStore.get("session")?.value;
    if (!session) {
      return NextResponse.json({ error: "Not logged in" }, { status: 401 });
    }

    const user = await verifyAuthenticatedSession(session);
    if (!user) {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    const bodyValue: unknown = await request.json();
    if (!bodyValue || typeof bodyValue !== "object" || Array.isArray(bodyValue)) {
      return NextResponse.json(
        { error: "Valid title details are required" },
        { status: 400 }
      );
    }
    const body = bodyValue as Record<string, unknown>;
    const mediaId =
      typeof body.mediaId === "string"
        ? body.mediaId.trim().slice(0, 200)
        : typeof body.movieId === "string"
          ? body.movieId.trim().slice(0, 200)
          : "";
    const mediaType =
      typeof body.mediaType === "string" ? body.mediaType.toLowerCase() : "";
    const title = typeof body.title === "string" ? body.title.trim().slice(0, 300) : "";

    if (!mediaId || !title || !["movie", "tv"].includes(mediaType)) {
      return NextResponse.json(
        { error: "Valid title details are required" },
        { status: 400 }
      );
    }

    if (
      body.profileId !== undefined &&
      body.profileId !== null &&
      typeof body.profileId !== "string"
    ) {
      return NextResponse.json(
        { error: "Profile not found" },
        { status: 400 }
      );
    }
    const requestedProfileId =
      body.profileId === undefined
        ? cookieStore.get("active-profile")?.value ?? null
        : body.profileId;
    const ownedProfile =
      requestedProfileId === null
        ? null
        : await resolveOwnedProfile(user.id, requestedProfileId);
    if (ownedProfile === undefined) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }
    const profileId = ownedProfile?.id ?? null;

    const existing = await prisma.myList.findFirst({
      where: {
        userId: user.id,
        profileId,
        mediaId,
        mediaType,
      },
      select: { id: true },
    });
    if (existing) {
      return NextResponse.json({ message: "Already in My List" });
    }

    await prisma.myList.create({
      data: {
        userId: user.id,
        profileId,
        mediaId,
        mediaType,
        title,
        posterPath:
          typeof body.posterPath === "string"
            ? body.posterPath.slice(0, 2000)
            : null,
        overview:
          typeof body.overview === "string"
            ? body.overview.slice(0, 5000)
            : null,
      },
    });

    return NextResponse.json({ message: "Added to My List" });
  } catch {
    return NextResponse.json(
      { error: "Could not update My List" },
      { status: 500 }
    );
  }
}
