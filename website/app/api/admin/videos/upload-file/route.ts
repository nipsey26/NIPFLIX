import { NextResponse } from "next/server";
import { uploadVideo } from "@/app/lib/bunny";
import { requireAdmin } from "@/app/lib/admin";
import { prisma } from "@/app/lib/prisma";
import { validateVideoFile } from "@/app/lib/upload-validation";
import { getVideoDetails } from "@/app/lib/bunny";


export async function POST(
  request:Request
){

  try{
    const admin = await requireAdmin();
    if ("error" in admin) {
      return NextResponse.json(
        { error: admin.error },
        { status: admin.status }
      );
    }

    const formData =
      await request.formData();



    const videoId =
      formData.get("videoId") as string;
    const movieId =
      formData.get("movieId") as string;


    const file =
      formData.get("file") as File;



    if(!videoId || !movieId || !file){

      return NextResponse.json(
        {
          error:"Missing video or file"
        },
        {
          status:400
        }
      );

    }

    const movie = await prisma.movie.findUnique({
      where: { id: movieId },
    });
    if (
      !movie ||
      (movie.bunnyGuid && movie.bunnyGuid !== videoId) ||
      (!movie.bunnyGuid && movie.bunnyVideoId !== videoId)
    ) {
      return NextResponse.json(
        { error: "Video is not associated with this movie" },
        { status: 403 }
      );
    }

    const validationError = validateVideoFile(file);
    if (validationError) {
      return NextResponse.json(
        { error: validationError },
        { status: 400 }
      );
    }
    const buffer =
      Buffer.from(
        await file.arrayBuffer()
      );



    await uploadVideo(
      videoId,
      buffer
    );

    const details = await getVideoDetails(videoId);
    const verified = details.status === 4;
    await prisma.mediaUpload.updateMany({
      where: {
        provider: "BUNNY",
        providerVideoId: videoId,
      },
      data: {
        status: verified ? "READY" : "PROCESSING",
        providerStatus: details.status ?? null,
        hlsUrl:
          `https://vz-${process.env.BUNNY_STREAM_LIBRARY_ID}.b-cdn.net/${videoId}/playlist.m3u8`,
        verifiedAt: verified ? new Date() : null,
        movieId,
      },
    });



    return NextResponse.json({

      success:true

    });



  }catch(error){

    console.error(error);


    return NextResponse.json(
      {
        error:"Upload failed"
      },
      {
        status:500
      }
    );

  }

}