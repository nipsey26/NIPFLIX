import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { requireAdmin } from "@/app/lib/admin";

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if ("error" in admin) {
    return NextResponse.json({ error: admin.error }, { status: admin.status });
  }
  const url = new URL(request.url);
  const search = url.searchParams.get("search")?.trim().slice(0, 100) || "";
  const people = await prisma.person.findMany({
    where: search
      ? { name: { contains: search, mode: "insensitive" } }
      : undefined,
    orderBy: { name: "asc" },
    take: 100,
  });
  return NextResponse.json(people);
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if ("error" in admin) {
    return NextResponse.json({ error: admin.error }, { status: admin.status });
  }
  const body = await request.json();
  const name =
    typeof body.name === "string" ? body.name.trim().slice(0, 200) : "";
  if (!name) {
    return NextResponse.json(
      { error: "Person name is required" },
      { status: 400 }
    );
  }
  const tmdbId =
    typeof body.tmdbId === "string" && body.tmdbId.trim()
      ? body.tmdbId.trim().slice(0, 100)
      : null;
  const person = tmdbId
    ? await prisma.person.upsert({
        where: { tmdbId },
        update: {
          name,
          imageUrl:
            typeof body.imageUrl === "string"
              ? body.imageUrl.slice(0, 2000)
              : undefined,
        },
        create: {
          name,
          tmdbId,
          imageUrl:
            typeof body.imageUrl === "string"
              ? body.imageUrl.slice(0, 2000)
              : null,
        },
      })
    : await prisma.person.create({
        data: {
          name,
          imageUrl:
            typeof body.imageUrl === "string"
              ? body.imageUrl.slice(0, 2000)
              : null,
        },
      });
  return NextResponse.json(person, { status: 201 });
}
