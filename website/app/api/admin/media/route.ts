import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { requireAdmin } from "@/app/lib/admin";

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if ("error" in admin) {
    return NextResponse.json({ error: admin.error }, { status: admin.status });
  }
  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get("page") || 1));
  const pageSize = Math.min(50, Math.max(1, Number(url.searchParams.get("pageSize") || 20)));
  const status = url.searchParams.get("status");
  const where: Record<string, unknown> = {};
  if (status && ["PENDING", "PROCESSING", "READY", "FAILED", "CANCELLED"].includes(status)) {
    where.status = status;
  }

  const [items, total] = await Promise.all([
    prisma.mediaUpload.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        movie: { select: { id: true, title: true } },
        episode: {
          select: {
            id: true,
            title: true,
            episodeNumber: true,
            season: {
              select: {
                seasonNumber: true,
                tvShow: { select: { id: true, title: true } },
              },
            },
          },
        },
      },
    }),
    prisma.mediaUpload.count({ where }),
  ]);

  return NextResponse.json({
    items,
    page,
    pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  });
}
