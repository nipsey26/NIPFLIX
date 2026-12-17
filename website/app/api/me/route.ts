import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyAuthenticatedSession } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";

export async function GET() {
  try {
    const cookieStore = await cookies();

    const session = cookieStore.get("session")?.value;

    if (!session) {
      return NextResponse.json(
        { user: null },
        { status: 401 }
      );
    }

    const user = await verifyAuthenticatedSession(session);

    if (!user) {
      return NextResponse.json(
        { user: null },
        { status: 401 }
      );
    }


    return NextResponse.json({
      user,
    });

  } catch (error) {
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}