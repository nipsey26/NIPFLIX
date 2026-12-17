import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { requireAdmin } from "@/app/lib/admin";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if ("error" in admin) {
    return NextResponse.json({ error: admin.error }, { status: admin.status });
  }
  const { id } = await context.params;
  const existing = await prisma.person.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Person not found" }, { status: 404 });
  }
  const body = await request.json();
  const person = await prisma.person.update({
    where: { id },
    data: {
      name:
        typeof body.name === "string" && body.name.trim()
          ? body.name.trim().slice(0, 200)
          : existing.name,
      imageUrl:
        typeof body.imageUrl === "string"
          ? body.imageUrl.slice(0, 2000)
          : existing.imageUrl,
      tmdbId:
        typeof body.tmdbId === "string"
          ? body.tmdbId.trim().slice(0, 100) || null
          : existing.tmdbId,
    },
  });
  return NextResponse.json(person);
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if ("error" in admin) {
    return NextResponse.json({ error: admin.error }, { status: admin.status });
  }
  const { id } = await context.params;
  await prisma.person.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
