import { NextResponse } from "next/server";
import { getCurrentUser } from "@/app/lib/auth";
import { resolveOwnedProfile } from "@/app/lib/profile-security";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body: unknown = await request.json();
    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      typeof (body as Record<string, unknown>).profileId !== "string"
    ) {
      return NextResponse.json(
        { error: "Profile ID is required" },
        { status: 400 }
      );
    }

    const profileId = (body as Record<string, string>).profileId.trim();
    const profile = await resolveOwnedProfile(user.id, profileId);
    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const response = NextResponse.json({ success: true });
    response.cookies.set("active-profile", profile.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Could not select profile" },
      { status: 500 }
    );
  }
}
