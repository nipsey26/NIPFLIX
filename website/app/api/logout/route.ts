import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { revokeSession } from "@/app/lib/auth";

export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;
  if (token) {
    await revokeSession(token);
  }
  const response = NextResponse.json({
    message: "Logged out successfully",
  });

  response.cookies.set("session", "", {
    httpOnly: true,
    expires: new Date(0),
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
  response.cookies.delete("active-profile");

  return response;
}