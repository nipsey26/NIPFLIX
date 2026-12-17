import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { requireAdmin } from "@/app/lib/admin";
import { deleteVideo } from "@/app/lib/bunny";

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if ("error" in admin) {
    return NextResponse.json({ error: admin.error }, { status: admin.status });
  }
  const { id } = await context.params;
  const upload = await prisma.mediaUpload.findUnique({ where: { id } });
  if (!upload) {
    return NextResponse.json({ error: "Media upload not found" }, { status: 404 });
  }
  if (!upload.movieId && !upload.episodeId) {
    return NextResponse.json(
      { error: "Media upload is not associated with content" },
      { status: 409 }
    );
  }
  if (upload.provider === "BUNNY" && upload.providerGuid) {
    await deleteVideo(upload.providerGuid);
  }
  await prisma.mediaUpload.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
