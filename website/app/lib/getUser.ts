import { cookies } from "next/headers";
import { prisma } from "@/app/lib/prisma";
import { verifyAuthenticatedSession } from "@/app/lib/auth";

export async function getCurrentUser() {
  const cookieStore = await cookies();

  const session = cookieStore.get("session")?.value;

  if (!session) {
    return null;
  }

  return verifyAuthenticatedSession(session);
}