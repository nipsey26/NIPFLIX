import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";


export async function GET(){

  try{


    const movies =
      await prisma.movie.findMany({

        where:{
          published:true,
          available:true,
        },

        orderBy:{
          createdAt:"desc",
        },
        select:{
          id:true,
          title:true,
          description:true,
          poster:true,
          backdrop:true,
          trailerUrl:true,
          category:true,
          year:true,
          featured:true,
          createdAt:true,
        },

      });



    return NextResponse.json(movies);



  }catch(error){


    return NextResponse.json(

      {
        error:"Could not load movies"
      },

      {
        status:500
      }

    );


  }

}