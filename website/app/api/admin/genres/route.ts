import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { requireAdmin } from "@/app/lib/admin";

export async function GET() {
  const admin = await requireAdmin();
  if ("error" in admin) {
    return NextResponse.json({ error: admin.error }, { status: admin.status });
  }
  const genres = await prisma.genre.findMany({
    orderBy: { name: "asc" },
  });
  return NextResponse.json(genres);
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if ("error" in admin) {
    return NextResponse.json({ error: admin.error }, { status: admin.status });
  }
  const body = await request.json();
  const name =
    typeof body.name === "string" ? body.name.trim().slice(0, 100) : "";
  if (!name) {
    return NextResponse.json(
      { error: "Genre name is required" },
      { status: 400 }
    );
  }
  const slug =
    typeof body.slug === "string" && body.slug.trim()
      ? body.slug.trim().toLowerCase().slice(0, 100)
      : name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  try {
    const genre = await prisma.genre.create({ data: { name, slug } });
    return NextResponse.json(genre, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "A genre with that name or slug already exists" },
      { status: 409 }
    );
  }
}
