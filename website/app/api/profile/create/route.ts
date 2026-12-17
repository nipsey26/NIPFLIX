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
  const name =
    typeof body.name === "string" ? body.name.trim().slice(0, 50) : "";
  const avatar =
    typeof body.avatar === "string" ? body.avatar.slice(0, 500) : "";

  if (!name) {
    return NextResponse.json(
      { error: "Profile name is required" },
      { status: 400 }
    );
  }

  const profile = await prisma.profile.create({

    data: {

      name: body.name,

      avatar: avatar || "/images/logo.png",

      kids: body.kids,

      userId: user.id,

    },

  });

  return NextResponse.json(profile);

}