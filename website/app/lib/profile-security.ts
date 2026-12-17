import { prisma } from "@/app/lib/prisma";

export async function resolveOwnedProfile(
  userId: string,
  profileId: unknown
) {
  if (profileId === null || profileId === undefined || profileId === "") {
    return null;
  }
  if (typeof profileId !== "string") return undefined;

  const profile = await prisma.profile.findFirst({
    where: { id: profileId, userId },
    select: { id: true, userId: true },
  });

  return profile ?? undefined;
}
