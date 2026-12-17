import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUser } from "@/app/lib/auth";

export async function POST(request: Request) {

  const user = await getCurrentUser();

  if (!user) {

    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );

  }

  const body = await request.json();
  const profileId =
    typeof body.id === "string" ? body.id.trim() : "";

  if (!profileId) {
    return NextResponse.json(
      { error: "Profile ID is required" },
      { status: 400 }
    );
  }

  const profile = await prisma.profile.findFirst({
    where: { id: profileId, userId: user.id },
  });

  if (!profile) {
    return NextResponse.json(
      { error: "Profile not found" },
      { status: 404 }
    );
  }

  await prisma.profile.delete({

    where: {

      id: body.id,

    },

  });

  return NextResponse.json({

    success: true,

  });

}