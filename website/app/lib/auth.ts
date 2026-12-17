import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/app/lib/prisma";
import { createHash, randomBytes } from "node:crypto";

function getKey() {
  if (!process.env.AUTH_SECRET) {
    throw new Error("Session authentication is not configured");
  }
  return new TextEncoder().encode(process.env.AUTH_SECRET);
}


export async function createSession(userId: string, role: string = "USER") {

  const nonce = randomBytes(32).toString("base64url");
  const token = await new SignJWT({ userId, role, nonce })

    .setProtectedHeader({
      alg: "HS256",
    })

    .setIssuedAt()

    .setExpirationTime("24h")

    .sign(getKey());

  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await prisma.session.create({
    data: {
      userId,
      tokenHash: hashSessionToken(token),
      expiresAt,
    },
  });

  return token;

}

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function revokeSession(token: string) {
  await prisma.session.updateMany({
    where: {
      tokenHash: hashSessionToken(token),
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
}



export async function verifySession(token: string) {

  try {

    const { payload } = await jwtVerify(
      token,
      getKey()
    );

    return payload;

  } catch {

    return null;

  }
}

export async function verifyAuthenticatedSession(token: string) {
  const payload = await verifySession(token);
  const userId =
    typeof payload?.userId === "string" ? payload.userId : null;
  if (!userId) return null;

  const sessionRecord = await prisma.session.findUnique({
    where: { tokenHash: hashSessionToken(token) },
    select: {
      userId: true,
      revokedAt: true,
      expiresAt: true,
    },
  });

  if (
    !sessionRecord ||
    sessionRecord.userId !== userId ||
    sessionRecord.revokedAt ||
    sessionRecord.expiresAt <= new Date()
  ) {
    return null;
  }

  return prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, role: true },
  });
}

export async function getCurrentUser() {

  const cookieStore = await cookies();

  const session = cookieStore.get("session")?.value;

  if (!session) {

    return null;

  }


  return verifyAuthenticatedSession(session);
}