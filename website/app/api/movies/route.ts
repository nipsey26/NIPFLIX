import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { hasVerifiedBunnySource } from "@/app/lib/media-security";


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
          bunnyGuid:true,
          bunnyStatus:true,
          bunnyHlsUrl:true,
        },
      });

    const playableMovies = movies
      .filter(hasVerifiedBunnySource)
      .map((movie) => ({
        id: movie.id,
        title: movie.title,
        description: movie.description,
        poster: movie.poster,
        backdrop: movie.backdrop,
        trailerUrl: movie.trailerUrl,
        category: movie.category,
        year: movie.year,
        featured: movie.featured,
        createdAt: movie.createdAt,
      }));
    return NextResponse.json(playableMovies);
  } catch {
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