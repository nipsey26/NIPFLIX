import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUser } from "@/app/lib/auth";
import { resolveOwnedProfile } from "@/app/lib/profile-security";


export async function GET(request: Request){


 try{
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const cookieStore = await cookies();
  const profileParam =
    url.searchParams.get("profileId") ||
    cookieStore.get("active-profile")?.value ||
    null;
  let profileId: string | null = null;

  if (profileParam) {
    const ownedProfile = await resolveOwnedProfile(user.id, profileParam);
    if (!ownedProfile) {
      return NextResponse.json(
        { error: "Profile not found" },
        { status: 404 }
      );
    }
    profileId = ownedProfile.id;
  }

  const movies =
    await prisma.watchProgress.findMany({
      where: profileId
        ? { userId: user.id, profileId }
        : { userId: user.id, profileId: null },

      orderBy:{

        updatedAt:"desc"

      },

      take:10

    });



  return NextResponse.json(movies);



 }catch{


  return NextResponse.json(

    {
      error:"Could not load history"
    },

    {
      status:500
    }

  );


 }


}