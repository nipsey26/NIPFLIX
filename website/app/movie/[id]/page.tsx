import { prisma } from "@/app/lib/prisma";
import Link from "next/link";


export default async function MoviePage({
  params,
}: {
  params: Promise<{
    id: string;
  }>;
}) {


  const { id } = await params;



  let movie = null;
  try {
    movie = await prisma.movie.findFirst({
      where: {
        OR: [
          { id },
          { tmdbId:id },
        ],
      },
    });
  } catch {
    return (
      <main className="flex min-h-screen items-center justify-center px-6 text-center">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.35em] text-red-500">NIPFLIX</p>
          <h1 className="mt-3 text-3xl font-black">Database unavailable</h1>
          <p className="mt-3 max-w-md text-gray-400">
            Movie details cannot be loaded until the database connection is configured.
          </p>
          <Link href="/" className="mt-6 inline-block rounded-xl bg-white px-5 py-3 font-black text-black">
            Return home
          </Link>
        </div>
      </main>
    );
  }






  if(!movie){

    return (

      <main
        className="
        min-h-screen
        bg-black
        text-white
        flex
        items-center
        justify-center
        "
      >

        <h1 className="text-4xl font-black">
          Movie Not Found
        </h1>

      </main>

    );

  }







  let suggestions: any[] = [];
  try {
    suggestions = await prisma.movie.findMany({
      where: {
        published:true,
        category: movie.category ? movie.category : undefined,
        NOT: { id: movie.id },
      },
      take:12,
      orderBy:{ createdAt:"desc" },
    });
  } catch {
    suggestions = [];
  }






  return (

    <main
      className="
      min-h-screen
      bg-black
      text-white
      "
    >





      <section
        className="
        relative
        h-[85vh]
        overflow-hidden
        "
      >



        <img

          src={
            movie.backdrop ||
            movie.poster ||
            "/images/logo.png"
          }

          alt={movie.title}

          className="
          absolute
          inset-0
          w-full
          h-full
          object-cover
          "

        />





        <div
          className="
          absolute
          inset-0
          bg-gradient-to-r
          from-black
          via-black/70
          to-transparent
          "
        />



        <div
          className="
          absolute
          inset-0
          bg-gradient-to-t
          from-black
          via-transparent
          "
        />







        <div
          className="
          absolute
          bottom-20
          left-6
          md:left-12
          max-w-4xl
          "
        >



          <h1
            className="
            text-5xl
            md:text-8xl
            font-black
            "
          >

            {movie.title}

          </h1>






          <div
            className="
            flex
            gap-5
            mt-5
            text-gray-300
            "
          >

            {
              movie.year && (

                <span>
                  {movie.year}
                </span>

              )
            }


            {
              movie.category && (

                <span>
                  {movie.category}
                </span>

              )
            }


          </div>







          <p
            className="
            mt-6
            text-gray-200
            text-lg
            md:text-xl
            max-w-3xl
            "
          >

            {movie.description}

          </p>








          <div
            className="
            flex
            gap-5
            mt-8
            "
          >




            {movie.published && movie.available ? (
              <Link
                href={`/player/${movie.id}`}
                className="rounded-xl bg-white px-10 py-5 text-xl font-black text-black"
              >
                ▶ Play
              </Link>
            ) : (
              <button
                type="button"
                disabled
                className="cursor-not-allowed rounded-xl bg-white/10 px-10 py-5 text-xl font-black text-gray-400"
              >
                Playback unavailable
              </button>
            )}








            {
              movie.trailerUrl && (

                <a

                  href={movie.trailerUrl}

                  target="_blank"

                  className="
                  bg-white/20
                  backdrop-blur
                  px-10
                  py-5
                  rounded-xl
                  font-black
                  text-xl
                  "
                >

                  Trailer

                </a>

              )
            }





          </div>





        </div>





      </section>









      <section
        className="
        px-6
        md:px-12
        py-16
        "
      >





        <h2
          className="
          text-3xl
          font-black
          mb-8
          "
        >

          More Like This

        </h2>






        <div
          className="
          grid
          grid-cols-2
          md:grid-cols-4
          lg:grid-cols-6
          gap-6
          "
        >


          {
            suggestions.map((item)=>(


              <Link

                key={item.id}

                href={`/movie/${item.id}`}

              >


                <img

                  src={item.poster}

                  alt={item.title}

                  className="
                  rounded-2xl
                  h-72
                  w-full
                  object-cover
                  hover:scale-105
                  transition
                  "

                />


                <h3
                  className="
                  mt-3
                  font-bold
                  "
                >

                  {item.title}

                </h3>


              </Link>


            ))
          }



        </div>




      </section>





    </main>

  );

}