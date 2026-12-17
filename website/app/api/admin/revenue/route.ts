import { NextResponse } from "next/server";
import { requireAdmin } from "@/app/lib/admin";

export async function GET() {
  const admin = await requireAdmin();
  if ("error" in admin) {
    return NextResponse.json(
      { error: admin.error },
      { status: admin.status }
    );
  }

  return NextResponse.json({
    configured: false,
    totalRevenue: 0,
    monthlyRevenue: 0,
    subscribers: 0,
    activeSubscriptions: 0,
    recentPayments: [],
  });
}
