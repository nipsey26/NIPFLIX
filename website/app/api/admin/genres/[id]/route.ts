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
  const body = await request.json();
  const existing = await prisma.genre.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Genre not found" }, { status: 404 });
  }
  const name =
    typeof body.name === "string" && body.name.trim()
      ? body.name.trim().slice(0, 100)
      : existing.name;
  const slug =
    typeof body.slug === "string" && body.slug.trim()
      ? body.slug.trim().toLowerCase().slice(0, 100)
      : existing.slug;
  try {
    const genre = await prisma.genre.update({
      where: { id },
      data: { name, slug },
    });
    return NextResponse.json(genre);
  } catch {
    return NextResponse.json(
      { error: "Genre name or slug is already in use" },
      { status: 409 }
    );
  }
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
  await prisma.genre.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
