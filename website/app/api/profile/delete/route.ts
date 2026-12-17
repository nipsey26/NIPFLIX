import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUser } from "@/app/lib/auth";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body: unknown = await request.json();
    const profileId =
      body && typeof body === "object" && !Array.isArray(body)
        ? (body as Record<string, unknown>).id
        : null;
    if (typeof profileId !== "string" || !profileId.trim()) {
      return NextResponse.json(
        { error: "Profile ID is required" },
        { status: 400 }
      );
    }

    const profile = await prisma.profile.findFirst({
      where: { id: profileId.trim(), userId: user.id },
      select: { id: true },
    });
    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    await prisma.profile.delete({ where: { id: profile.id } });
    const response = NextResponse.json({ success: true });
    const cookieStore = await cookies();
    if (cookieStore.get("active-profile")?.value === profile.id) {
      response.cookies.delete("active-profile");
    }
    return response;
  } catch {
    return NextResponse.json(
      { error: "Could not delete profile" },
      { status: 500 }
    );
  }
}