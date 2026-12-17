import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { prisma } from "@/app/lib/prisma";
import { verifyAuthenticatedSession } from "@/app/lib/auth";
import { resolveOwnedProfile } from "@/app/lib/profile-security";


export async function POST(request: Request) {

  try {

    const cookieStore = await cookies();

    const session = cookieStore.get("session")?.value;


    if (!session) {

      return NextResponse.json(
        {
          error: "Not logged in",
        },
        {
          status: 401,
        }
      );

    }



    const user = await verifyAuthenticatedSession(session);



    if (!user) {

      return NextResponse.json(
        {
          error: "Invalid session",
        },
        {
          status: 401,
        }
      );

    }



    const body = await request.json();


    const {
      mediaId,
      mediaType = "movie",
      profileId: requestedProfileId,
    } = body;

    const ownedProfile =
      requestedProfileId === undefined || requestedProfileId === null
        ? null
        : await resolveOwnedProfile(user.id, requestedProfileId);
    if (ownedProfile === undefined) {
      return NextResponse.json(
        { error: "Profile not found" },
        { status: 404 }
      );
    }
    const profileId = ownedProfile?.id ?? null;



    if (!mediaId) {

      return NextResponse.json(
        {
          error: "Media ID missing",
        },
        {
          status: 400,
        }
      );

    }




    await prisma.myList.deleteMany({

      where: {

        userId: user.id,
        profileId,

        mediaId: String(mediaId),

        mediaType,

      },

    });




    return NextResponse.json({

      message: "Removed from My List",

    });



  } catch (error:any) {


    console.log(
      "REMOVE LIST ERROR:",
      error
    );



    return NextResponse.json(

      {
        error:
          error.message || "Something went wrong",
      },

      {
        status: 500,
      }

    );


  }

}