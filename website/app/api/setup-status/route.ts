import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    database: Boolean(process.env.DATABASE_URL),
    authentication: Boolean(process.env.AUTH_SECRET),
    tmdb: Boolean(process.env.TMDB_API_KEY),
  });
}
