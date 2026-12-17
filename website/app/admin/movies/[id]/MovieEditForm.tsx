"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function MovieEditForm({
  movie,
}: {
  movie: any;
}) {

  const router = useRouter();

  const [loading,setLoading] = useState(false);
  const [uploading,setUploading] = useState(false);
  const [message,setMessage] = useState("");
  const [genres,setGenres] = useState<Array<{id:string;name:string}>>([]);
  const [people,setPeople] = useState<Array<{id:string;name:string}>>([]);
  const [genreIds,setGenreIds] = useState<string[]>(
    Array.isArray(movie.genres)
      ? movie.genres.map((relation:{genreId:string})=>relation.genreId)
      : []
  );
  const [peopleAssignments,setPeopleAssignments] = useState<Array<{personId:string;role:string;characterName:string}>>(
    Array.isArray(movie.people)
      ? movie.people.map((relation:{personId:string;role:string;characterName:string|null})=>({
          personId: relation.personId,
          role: relation.role,
          characterName: relation.characterName || "",
        }))
      : []
  );

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/genres").then((response) => response.json()),
      fetch("/api/admin/people").then((response) => response.json()),
    ]).then(([genreData, peopleData]) => {
      if (Array.isArray(genreData)) setGenres(genreData);
      if (Array.isArray(peopleData)) setPeople(peopleData);
    }).catch(() => undefined);
  }, []);



  const [form,setForm] = useState({

    title: movie.title || "",

    description: movie.description || "",

    poster: movie.poster || "",

    backdrop: movie.backdrop || "",

    trailerUrl: movie.trailerUrl || "",

    category: movie.category || "",

    year: movie.year ? String(movie.year) : "",

    releaseDate:
      movie.releaseDate
        ? new Date(movie.releaseDate).toISOString().slice(0, 10)
        : "",
    runtimeMinutes:
      movie.runtimeMinutes ? String(movie.runtimeMinutes) : "",
    ageRating: movie.ageRating || "",

    featured: movie.featured,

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



  async function uploadMovie(
    e:React.ChangeEvent<HTMLInputElement>
  ){

    const file =
      e.target.files?.[0];


    if(!file) return;


    setUploading(true);

    setMessage(
      "Uploading to Bunny Stream..."
    );


    const data =
      new FormData();


    data.append(
      "file",
      file
    );


    try{


      const response =
        await fetch(
          `/api/admin/movies/${movie.id}/upload`,
          {
            method:"POST",
            body:data,
          }
        );



      const result =
        await response.json();



      if(!response.ok){

        throw new Error(
          result.error ||
          "Upload failed"
        );

      }



      setMessage(
        "Bunny Stream upload complete ✅"
      );


      router.refresh();



    }catch(error:any){

      setMessage(
        error.message
      );


    }finally{

      setUploading(false);

    }

  }





  async function save(){

    setLoading(true);


    const response =
      await fetch(
        `/api/admin/movies/${movie.id}`,
        {

          method:"PUT",

          headers:{
            "Content-Type":"application/json",
          },

          body:JSON.stringify({ ...form, genreIds, people: peopleAssignments }),

        }
      );



    if(response.ok){

      router.push(
        "/admin/movies"
      );

      router.refresh();

    }else{

      alert(
        "Failed updating movie"
      );

    }


    setLoading(false);
  }

  async function setPublishStatus(published: boolean) {
    setLoading(true);
    const response = await fetch(`/api/admin/movies/${movie.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, published, genreIds, people: peopleAssignments }),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.error || "Could not update publishing status");
    } else {
      setMessage(
        published
          ? "Movie published"
          : "Movie unpublished"
      );
      router.refresh();
    }
    setLoading(false);
  }




  return (

    <div className="
    space-y-8
    bg-neutral-950
    border border-white/10
    rounded-3xl
    p-8
    ">


      <div className="
      bg-neutral-900
      rounded-3xl
      p-6
      border border-white/10
      ">


        <h2 className="
        text-3xl
        font-black
        ">
          Bunny Stream Upload
        </h2>


        <p className="
        text-gray-400
        mt-2
        ">
          Upload your movie file and stream it through NIPFLIX.
        </p>


        <input
          type="file"
          accept="video/*"
          onChange={uploadMovie}
          disabled={uploading}
          className="
          mt-5
          "
        />


        <p className="
        mt-4
        text-green-400
        font-bold
        ">
          {message}
        </p>


        {movie.bunnyGuid && (

          <p className="text-gray-400 mt-3">

            Bunny ID:
            {" "}
            {movie.bunnyGuid}

          </p>

        )}


      </div>







      <input
        value={form.title}
        onChange={e=>update("title",e.target.value)}
        placeholder="Movie Title"
        className="
        w-full
        bg-black
        border border-white/20
        rounded-xl
        px-5
        py-4
        "
      />



      <textarea

        value={form.description}

        onChange={
          e=>update(
            "description",
            e.target.value
          )
        }

        placeholder="Description"

        className="
        w-full
        h-40
        bg-black
        border border-white/20
        rounded-xl
        px-5
        py-4
        "

      />



      <input
        value={form.poster}
        onChange={e=>update("poster",e.target.value)}
        placeholder="Poster URL"
        className="
        w-full
        bg-black
        border border-white/20
        rounded-xl
        px-5
        py-4
        "
      />



      <input
        value={form.backdrop}
        onChange={e=>update("backdrop",e.target.value)}
        placeholder="Backdrop URL"
        className="
        w-full
        bg-black
        border border-white/20
        rounded-xl
        px-5
        py-4
        "
      />



      <input
        value={form.trailerUrl}
        onChange={e=>update("trailerUrl",e.target.value)}
        placeholder="Trailer URL"
        className="
        w-full
        bg-black
        border border-white/20
        rounded-xl
        px-5
        py-4
        "
      />

      <div className="grid gap-4 md:grid-cols-3">
        <input
          type="date"
          aria-label="Release date"
          value={form.releaseDate}
          onChange={(event) => update("releaseDate", event.target.value)}
          className="rounded-xl border border-white/20 bg-black px-5 py-4"
        />
        <input
          type="number"
          min="0"
          aria-label="Runtime in minutes"
          value={form.runtimeMinutes}
          onChange={(event) => update("runtimeMinutes", event.target.value)}
          className="rounded-xl border border-white/20 bg-black px-5 py-4"
          placeholder="Runtime"
        />
        <input
          aria-label="Age rating"
          value={form.ageRating}
          onChange={(event) => update("ageRating", event.target.value)}
          className="rounded-xl border border-white/20 bg-black px-5 py-4"
          placeholder="Age rating"
        />
      </div>

      <section className="grid gap-5 rounded-3xl border border-white/10 bg-neutral-900 p-6 md:grid-cols-2">
        <div>
          <h2 className="text-2xl font-black">Genres</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {genres.map((genre) => (
              <label key={genre.id} className="flex cursor-pointer items-center gap-2 rounded-full border border-white/10 px-3 py-2">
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
          <h2 className="text-2xl font-black">Cast & Crew</h2>
          <select
            aria-label="Add cast or crew"
            className="mt-4 w-full rounded-xl border border-white/10 bg-black px-4 py-3"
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
                <div key={assignment.personId} className="grid gap-2 rounded-xl bg-black p-3 md:grid-cols-[1fr_140px_1fr_auto]">
                  <span className="py-2 font-bold">{person?.name || "Person"}</span>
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
                  <input
                    aria-label="Character name"
                    value={assignment.characterName}
                    onChange={(event) =>
                      setPeopleAssignments((current) =>
                        current.map((item) =>
                          item.personId === assignment.personId
                            ? { ...item, characterName: event.target.value }
                            : item
                        )
                      )
                    }
                    className="rounded-lg border border-white/10 bg-neutral-950 px-3 py-2"
                    placeholder="Character"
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



      <button

        onClick={save}

        disabled={loading}

        className="
        bg-red-600
        hover:bg-red-700
        rounded-2xl
        px-10
        py-5
        text-xl
        font-black
        "

      >

        {
          loading
          ? "Saving..."
          : "Save Movie"
        }

      </button>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => window.open(`/movie/${movie.id}`, "_blank", "noopener,noreferrer")}
          className="rounded-xl border border-white/20 px-6 py-3 font-black"
        >
          Preview
        </button>
        <button
          type="button"
          onClick={() => setPublishStatus(true)}
          disabled={loading}
          className="rounded-xl bg-green-600 px-6 py-3 font-black"
        >
          Publish
        </button>
        <button
          type="button"
          onClick={() => setPublishStatus(false)}
          disabled={loading}
          className="rounded-xl border border-white/20 px-6 py-3 font-black"
        >
          Unpublish
        </button>
      </div>


    </div>

  );

}