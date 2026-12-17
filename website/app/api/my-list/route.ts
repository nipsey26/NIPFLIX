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
        { error: "Not logged in" },
        { status: 401 }
      );

    }


    const user = await verifyAuthenticatedSession(session);

    if (!user) {

      return NextResponse.json(
        { error: "Invalid session" },
        { status:401 }
      );

    }


    const body = await request.json();


    const {
      movieId,
      title,
      posterPath,
      overview,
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


    if(!movieId || !title){

      return NextResponse.json(
        {
          error:"Movie information missing"
        },
        {
          status:400
        }
      );

    }



    const existing = await prisma.myList.findFirst({
      where: {
        userId: user.id,
        profileId,
        mediaId: String(movieId),
        mediaType: "movie",
      },

    });



    if(existing){

      return NextResponse.json({

        message:"Already in My List"

      });

    }



    const movie = await prisma.myList.create({

      data:{

        userId:user.id,
        profileId,

        mediaId:String(movieId),

        mediaType:"movie",

        title,

        posterPath,

        overview

      }

    });



    return NextResponse.json({

      message:"Added to My List",

      movie

    });


  } catch(error:any){

    console.log(error);


    return NextResponse.json(

      {
        error:error.message
      },

      {
        status:500
      }

    );

  }

}