import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import bcrypt from "bcryptjs";
import { createSession } from "@/app/lib/auth";
import { checkRateLimit } from "@/app/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";
    const limit = checkRateLimit(`admin-login:${ip}`, 5, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many attempts" },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSeconds) },
        }
      );
    }
    const body = await request.json();

    const { email, password } = body;


    if (!email || !password) {
      return NextResponse.json(
        {
          error: "Email and password are required",
        },
        {
          status: 400,
        }
      );
    }


    const cleanEmail =
      typeof email === "string" ? email.trim().toLowerCase().slice(0, 254) : "";

    const user = await prisma.user.findUnique({
      where: {
        email: cleanEmail,
      },
    });


    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }


    if (user.role !== "ADMIN") {
      return NextResponse.json(
        {
          error: "Access denied",
        },
        {
          status: 403,
        }
      );
    }


    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );


    if (!passwordMatch) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }


    const session = await createSession(user.id, user.role);


    const response = NextResponse.json({
      message: "Admin login successful",
      admin: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });


    response.cookies.set(
      "session",
      session,
      {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24,
        path: "/",
      }
    );


    return response;


  } catch {
    return NextResponse.json(
      {
        error: !process.env.DATABASE_URL
          ? "Database connection is not configured for this environment"
          : "Login is temporarily unavailable",
      },
      {
        status: 500,
      }
    );

  }
}