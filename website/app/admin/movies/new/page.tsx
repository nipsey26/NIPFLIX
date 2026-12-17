"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function NewMoviePage() {

  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [genres,setGenres] = useState<Array<{id:string;name:string}>>([]);
  const [genreIds,setGenreIds] = useState<string[]>([]);
  const [people,setPeople] = useState<Array<{id:string;name:string}>>([]);
  const [peopleAssignments,setPeopleAssignments] = useState<Array<{personId:string;role:string;characterName:string}>>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/genres").then((response) => response.json()),
      fetch("/api/admin/people").then((response) => response.json()),
    ]).then(([genreData, peopleData]) => {
      if (Array.isArray(genreData)) setGenres(genreData);
      if (Array.isArray(peopleData)) setPeople(peopleData);
    }).catch(() => undefined);
  }, []);

  const [form, setForm] = useState({

    title:"",
    description:"",
    poster:"",
    backdrop:"",
    trailerUrl:"",
    category:"",
    year:"",
    releaseDate:"",
    runtimeMinutes:"",
    ageRating:"",
    featured:false,

  });



  function update(
    key:string,
    value:any
  ){

    setForm(prev=>({
      ...prev,
      [key]:value,
    }));

  }



  async function saveMovie(){

    setLoading(true);
    setMessage("");

    try{


      const res =
      await fetch(
        "/api/admin/movies",
        {
          method:"POST",

          headers:{
            "Content-Type":"application/json",
          },

          body:JSON.stringify({ ...form, genreIds, people: peopleAssignments }),

        }
      );



      if(res.ok){

        router.push("/admin/movies");
        router.refresh();

      }else{

        setMessage("Failed creating movie");

      }



    }catch{

      setMessage("Error creating movie");

    }


    setLoading(false);

  }





  return (

    <main className="space-y-8">


      <h1 className="text-5xl font-black">
        Add New Movie
      </h1>




      <div className="
      bg-neutral-950
      border
      border-white/10
      rounded-3xl
      p-8
      space-y-6
      ">



        <input
          placeholder="Movie title"
          value={form.title}
          onChange={e=>update("title",e.target.value)}
          className="input"
        />


        <textarea
          placeholder="Description"
          value={form.description}
          onChange={e=>update("description",e.target.value)}
          className="input h-40"
        />



        <input
          placeholder="Poster URL"
          value={form.poster}
          onChange={e=>update("poster",e.target.value)}
          className="input"
        />



        <input
          placeholder="Backdrop URL"
          value={form.backdrop}
          onChange={e=>update("backdrop",e.target.value)}
          className="input"
        />



        <input
          placeholder="Trailer URL"
          value={form.trailerUrl}
          onChange={e=>update("trailerUrl",e.target.value)}
          className="input"
        />



        <div className="grid md:grid-cols-2 gap-5">


          <input
            placeholder="Category"
            value={form.category}
            onChange={e=>update("category",e.target.value)}
            className="input"
          />


          <input
            placeholder="Year"
            value={form.year}
            onChange={e=>update("year",e.target.value)}
            className="input"
          />


        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <input
            type="date"
            aria-label="Release date"
            value={form.releaseDate}
            onChange={(event) => update("releaseDate", event.target.value)}
            className="input"
          />
          <input
            type="number"
            min="0"
            aria-label="Runtime in minutes"
            value={form.runtimeMinutes}
            onChange={(event) => update("runtimeMinutes", event.target.value)}
            className="input"
            placeholder="Runtime"
          />
          <input
            aria-label="Age rating"
            value={form.ageRating}
            onChange={(event) => update("ageRating", event.target.value)}
            className="input"
            placeholder="Age rating"
          />
        </div>

        <section className="grid gap-5 md:grid-cols-2">
          <div>
            <h2 className="text-xl font-black">Genres</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {genres.map((genre) => (
                <label key={genre.id} className="flex items-center gap-2 rounded-full border border-white/10 px-3 py-2">
                  <input
                    type="checkbox"
                    checked={genreIds.includes(genre.id)}
                    onChange={(event) =>
                      setGenreIds((current) =>
                        event.target.checked
                          ? [...current, genre.id]
                          : current.filter((id) => id !== genre.id)
                      )
                    }
                  />
                  {genre.name}
                </label>
              ))}
            </div>
          </div>
          <div>
            <h2 className="text-xl font-black">Cast & Crew</h2>
            <select
              aria-label="Add cast or crew"
              defaultValue=""
              onChange={(event) => {
                const personId = event.target.value;
                if (!personId) return;
                setPeopleAssignments((current) =>
                  current.some((person) => person.personId === personId)
                    ? current
                    : [...current, { personId, role: "Cast", characterName: "" }]
                );
                event.target.value = "";
              }}
              className="mt-3 w-full rounded-xl border border-white/10 bg-black px-4 py-3"
            >
              <option value="">Add person</option>
              {people.map((person) => (
                <option key={person.id} value={person.id}>{person.name}</option>
              ))}
            </select>
            <div className="mt-3 space-y-2">
              {peopleAssignments.map((assignment) => {
                const person = people.find((item) => item.id === assignment.personId);
                return (
                  <div key={assignment.personId} className="grid gap-2 rounded-xl bg-black p-3 md:grid-cols-[1fr_1fr_auto]">
                    <span className="py-2">{person?.name || "Person"}</span>
                    <input
                      aria-label="Role"
                      value={assignment.role}
                      onChange={(event) =>
                        setPeopleAssignments((current) =>
                          current.map((item) =>
                            item.personId === assignment.personId
                              ? { ...item, role: event.target.value }
                              : item
                          )
                        )
                      }
                      className="rounded-lg border border-white/10 bg-neutral-950 px-3 py-2"
                      placeholder="Role"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setPeopleAssignments((current) =>
                          current.filter((item) => item.personId !== assignment.personId)
                        )
                      }
                      className="font-bold text-red-400"
                    >
                      Remove
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>



        <div className="flex gap-6 flex-wrap font-bold">


          <label>
            <input
            type="checkbox"
            checked={form.featured}
            onChange={e=>update("featured",e.target.checked)}
            />
            {" "}Featured
          </label>


        </div>



        <button
          onClick={saveMovie}
          disabled={loading}
          className="
          bg-red-600
          rounded-2xl
          px-10
          py-5
          font-black
          text-xl
          "
        >

          {loading ? "Saving..." : "Create Movie"}

        </button>


        {message && (
          <p className="text-red-400 font-bold">
            {message}
          </p>
        )}



      </div>


    </main>

  );

}