import { NextResponse } from "next/server";
import { getVideos } from "@/app/lib/bunny";
import { requireAdmin } from "@/app/lib/admin";

export async function GET() {
  try {
    const admin = await requireAdmin();
    if ("error" in admin) {
      return NextResponse.json(
        { error: admin.error },
        { status: admin.status }
      );
    }
    const videos = await getVideos();

    return NextResponse.json(videos);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Failed to load Bunny Stream videos.",
      },
      {
        status: 500,
      }
    );
  }
}