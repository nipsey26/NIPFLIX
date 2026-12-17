import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUser } from "@/app/lib/auth";



export async function POST(
  request: Request
) {

  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body =
      await request.json();



    const id =
      typeof body.id === "string" ? body.id.trim() : "";



    if(!id){


      return NextResponse.json(

        {
          error:"Movie id missing"
        },

        {
          status:400
        }

      );

    }






    const movie =
      await prisma.movie.findFirst({
        where: {
          id,
          published: true,
          available: true,
        },
      });

    if (!movie) {
      return NextResponse.json(
        { error: "Video unavailable" },
        { status: 404 }
      );
    }

    const updated =
      await prisma.movie.update({

        where:{

          id,

        },


        data:{

          views:{

            increment:1

          }

        }


      });







    return NextResponse.json({

      success:true,

      views: updated.views

    });





  } catch(error){


    return NextResponse.json(

      {
        error:"Could not update movie views"
      },

      {
        status:500
      }

    );


  }

}