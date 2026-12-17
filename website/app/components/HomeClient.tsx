"use client";

import { useRouter } from "next/navigation";
import Hero from "./Hero";
import MovieRow from "./MovieRow";
import ContinueWatching from "./ContinueWatching";


export default function HomeClient({
  databaseUnavailable = false,
  featured,

  databaseMovies = [],

  featuredMovies = [],

  actionMovies = [],

  comedyMovies = [],

  horrorMovies = [],

  trending = [],

  popular = [],

  topRated = [],

  nowPlaying = [],

  upcoming = [],

  continueWatching = [],


}:any){


  const router = useRouter();



  return (

    <main
      className="
      min-h-screen
      bg-black
      text-white
      "
    >
      {databaseUnavailable && (
        <section className="mx-6 mt-8 rounded-2xl border border-yellow-500/30 bg-yellow-500/10 p-6 md:mx-12">
          <h1 className="text-2xl font-black">NIPFLIX Preview</h1>
          <p className="mt-2 text-gray-300">
            The database-backed catalog is unavailable in this local preview.
            No sample or fake content is displayed.
          </p>
        </section>
      )}

      {
        featured && (

          <Hero
            movie={featured}
          />

        )
      }






      <div
        className="
        relative
        z-20
        -mt-10
        "
      >




        <ContinueWatching

          items={continueWatching}

        />







        <MovieRow

          title="🔥 Trending Now"

          movies={trending}

        />






        <MovieRow

          title="🎬 NIPFLIX Library"

          movies={databaseMovies}

        />






        <MovieRow

          title="⭐ Featured"

          movies={featuredMovies}

        />







        {
          actionMovies.length > 0 && (

            <MovieRow

              title="💥 Action"

              movies={actionMovies}

            />

          )
        }







        {
          comedyMovies.length > 0 && (

            <MovieRow

              title="😂 Comedy"

              movies={comedyMovies}

            />

          )
        }







        {
          horrorMovies.length > 0 && (

            <MovieRow

              title="👻 Horror"

              movies={horrorMovies}

            />

          )
        }







        <MovieRow

          title="🔥 Popular"

          movies={popular}

        />







        <MovieRow

          title="🏆 Top Rated"

          movies={topRated}

        />







        <MovieRow

          title="🎥 Now Playing"

          movies={nowPlaying}

        />







        <MovieRow

          title="🚀 Coming Soon"

          movies={upcoming}

        />




      </div>


    </main>

  );

}