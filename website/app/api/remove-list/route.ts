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
      return NextResponse.json({ error: "Valid title details are required" }, { status: 400 });
    }
    const body = bodyValue as Record<string, unknown>;
    const mediaId =
      typeof body.mediaId === "string"
        ? body.mediaId.trim().slice(0, 200)
        : typeof body.movieId === "string"
          ? body.movieId.trim().slice(0, 200)
          : "";
    const mediaType =
      typeof body.mediaType === "string" ? body.mediaType.toLowerCase() : "movie";
    if (!mediaId || !["movie", "tv"].includes(mediaType)) {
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
      return NextResponse.json({ error: "Profile not found" }, { status: 400 });
    }
    const requestedProfileId =
      body.profileId === undefined
        ? cookieStore.get("active-profile")?.value ?? null
        : body.profileId;
    const profile =
      requestedProfileId === null
        ? null
        : await resolveOwnedProfile(user.id, requestedProfileId);
    if (profile === undefined) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    await prisma.myList.deleteMany({
      where: {
        userId: user.id,
        profileId: profile?.id ?? null,
        mediaId,
        mediaType,
      },
    });

    return NextResponse.json({ message: "Removed from My List" });
  } catch {
    return NextResponse.json(
      { error: "Could not update My List" },
      { status: 500 }
    );
  }
}
