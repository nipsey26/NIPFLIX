"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Movie = {
  id: string;
  title: string;
  poster: string;
  year: number | null;
  category: string | null;
  available: boolean;
  featured: boolean;
  published: boolean;
};

export default function AdminMoviesPage() {

  const [movies, setMovies] = useState<Movie[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);



  async function loadMovies(){

    setLoading(true);
    setError("");
    try {
      const res = await fetch(
        `/api/admin/movies?page=${page}&pageSize=12&search=${encodeURIComponent(search)}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load movies");
      setMovies(data.items || []);
      setTotalPages(data.totalPages || 1);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load movies");
    } finally {
      setLoading(false);
    }

  }





  useEffect(()=>{
    const timeout = window.setTimeout(loadMovies, 250);
    return () => window.clearTimeout(timeout);
  },[page, search]);






  async function deleteMovie(id:string){

    if(!confirm("Delete this movie?")) return;


    const response = await fetch(
      `/api/admin/movies/${id}`,
      {
        method:"DELETE",
      }
    );
    if (!response.ok) {
      const data = await response.json();
      setError(data.error || "Could not delete movie");
      return;
    }
    await loadMovies();

  }






  const filteredMovies =
    movies.filter(movie =>
      movie.title
      .toLowerCase()
      .includes(
        search.toLowerCase()
      )
    );







  return (

    <main className="
    space-y-8
    ">


      <div className="
      flex
      flex-col
      md:flex-row
      md:justify-between
      gap-5
      ">


        <div>

          <h1 className="
          text-5xl
          font-black
          ">
            Movie Library
          </h1>


          <p className="
          text-gray-400
          mt-2
          ">
            Manage all NIPFLIX movies.
          </p>


        </div>

        {totalPages > 1 && (
          <div className="flex justify-center gap-3">
            <button
              disabled={page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="rounded-xl border border-white/10 px-4 py-2 disabled:opacity-40"
            >
              Previous
            </button>
            <span className="px-4 py-2 text-gray-400">Page {page} of {totalPages}</span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              className="rounded-xl border border-white/10 px-4 py-2 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}




        <div className="
        flex
        gap-3
        ">


          <input
            placeholder="Search movies..."
            value={search}
            onChange={
              e=>setSearch(e.target.value)
            }
            className="
            bg-neutral-900
            border
            border-white/10
            rounded-xl
            px-5
            py-4
            w-full
            md:w-80
            "
          />



          <Link
            href="/admin/movies/new"
            className="
            bg-red-600
            rounded-xl
            px-6
            py-4
            font-black
            "
          >
            Add
          </Link>


        </div>


      </div>






      {loading && (

        <p className="text-gray-400">
          Loading movies...
        </p>

      )}

      {error && (
        <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
          {error}
        </p>
      )}

      {!loading && !error && movies.length === 0 && (
        <p className="rounded-2xl border border-white/10 bg-neutral-950 p-10 text-center text-gray-400">
          No movies found.
        </p>
      )}







      <div className="
      grid
      grid-cols-2
      md:grid-cols-3
      lg:grid-cols-5
      gap-6
      ">



      {filteredMovies.map(movie=>(


        <div
          key={movie.id}
          className="
          bg-neutral-950
          border
          border-white/10
          rounded-3xl
          overflow-hidden
          "
        >


          <img

            src={movie.poster}

            alt={movie.title}

            className="
            w-full
            h-72
            object-cover
            "

          />



          <div className="p-4">


            <h2 className="
            font-black
            line-clamp-2
            ">
              {movie.title}
            </h2>



            <p className="
            text-gray-400
            mt-2
            ">
              {movie.year || "N/A"}
            </p>





            <div className="
            flex
            flex-wrap
            gap-2
            mt-3
            ">


              {movie.available && (

                <span className="
                bg-green-600
                px-3
                py-1
                rounded-full
                text-xs
                font-bold
                ">
                  Available
                </span>

              )}



              {movie.featured && (

                <span className="
                bg-yellow-500
                text-black
                px-3
                py-1
                rounded-full
                text-xs
                font-bold
                ">
                  Featured
                </span>

              )}



              {movie.published && (

                <span className="
                bg-red-600
                px-3
                py-1
                rounded-full
                text-xs
                font-bold
                ">
                  Published
                </span>

              )}



            </div>





            <div className="
            grid
            grid-cols-2
            gap-2
            mt-5
            ">



              <Link

                href={`/admin/movies/${movie.id}`}

                className="
                bg-white
                text-black
                rounded-xl
                py-2
                text-center
                font-black
                "
              >
                Edit
              </Link>





              <button

                onClick={()=>
                  deleteMovie(movie.id)
                }

                className="
                bg-red-600
                rounded-xl
                font-black
                "
              >
                Delete
              </button>




            </div>


          </div>


        </div>


      ))}


      </div>



    </main>

  );

}