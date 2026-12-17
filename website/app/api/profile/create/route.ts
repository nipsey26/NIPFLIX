import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUser } from "@/app/lib/auth";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Profile details are required" },
        { status: 400 }
      );
    }
    const input = body as Record<string, unknown>;
    const name =
      typeof input.name === "string" ? input.name.trim().slice(0, 50) : "";
    const avatar =
      typeof input.avatar === "string" ? input.avatar.slice(0, 500) : "";
    const kids = typeof input.kids === "boolean" ? input.kids : false;

    if (!name) {
      return NextResponse.json(
        { error: "Profile name is required" },
        { status: 400 }
      );
    }

    const profile = await prisma.profile.create({
      data: {
        name,
        avatar: avatar || "/images/logo.png",
        kids,
        userId: user.id,
      },
    });
    return NextResponse.json(profile, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Could not create profile" },
      { status: 500 }
    );
  }
}