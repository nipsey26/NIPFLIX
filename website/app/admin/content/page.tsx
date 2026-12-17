"use client";

import { useEffect, useState } from "react";

type Genre = { id: string; name: string; slug: string };
type Person = { id: string; name: string; imageUrl: string | null };

export default function ContentOrganizationPage() {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [people, setPeople] = useState<Person[]>([]);
  const [genreName, setGenreName] = useState("");
  const [personName, setPersonName] = useState("");
  const [error, setError] = useState("");

  async function load() {
    setError("");
    try {
      const [genreResponse, personResponse] = await Promise.all([
        fetch("/api/admin/genres"),
        fetch("/api/admin/people"),
      ]);
      if (!genreResponse.ok || !personResponse.ok) throw new Error("Could not load organization data");
      setGenres(await genreResponse.json());
      setPeople(await personResponse.json());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load organization data");
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function createGenre() {
    setError("");
    const response = await fetch("/api/admin/genres", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: genreName }),
    });
    const data = await response.json();
    if (!response.ok) setError(data.error || "Could not create genre");
    else {
      setGenreName("");
      await load();
    }
  }

  async function createPerson() {
    setError("");
    const response = await fetch("/api/admin/people", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: personName }),
    });
    const data = await response.json();
    if (!response.ok) setError(data.error || "Could not create person");
    else {
      setPersonName("");
      await load();
    }

  }

  async function editGenre(genre: Genre) {
    const name =
      window.prompt("Genre name", genre.name)?.trim();
    if (!name) return;
    const response = await fetch(`/api/admin/genres/${genre.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    if (response.ok) await load();
  }

  async function deleteGenre(id: string) {
    if (!confirm("Delete this genre? Existing relationships will be removed.")) {
      return;
    }
    const response = await fetch(`/api/admin/genres/${id}`, {
      method: "DELETE",
    });
    if (response.ok) await load();
  }

  async function editPerson(person: Person) {
    const name =
      window.prompt("Person name", person.name)?.trim();
    if (!name) return;
    const imageUrl =
      window.prompt("Image URL", person.imageUrl || "") || null;
    const response = await fetch(`/api/admin/people/${person.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, imageUrl }),
    });
    if (response.ok) await load();
  }

  async function deletePerson(id: string) {
    if (!confirm("Delete this person? Existing cast and crew relationships will be removed.")) {
      return;
    }
    const response = await fetch(`/api/admin/people/${id}`, {
      method: "DELETE",
    });
    if (response.ok) await load();
  }

  return (
    <main className="space-y-8">
      <header>
        <p className="text-sm font-black uppercase tracking-[0.35em] text-red-500">Organization</p>
        <h1 className="mt-2 text-4xl font-black md:text-5xl">Genres & People</h1>
      </header>
      {error && <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">{error}</p>}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-white/10 bg-neutral-950 p-5">
          <h2 className="text-xl font-black">Genres</h2>
          <div className="mt-4 flex gap-2">
            <input
              aria-label="Genre name"
              value={genreName}
              onChange={(event) => setGenreName(event.target.value)}
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black px-4 py-3"
              placeholder="Genre name"
            />
            <button onClick={createGenre} className="rounded-xl bg-red-600 px-5 py-3 font-black">Add</button>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {genres.length === 0 ? (
              <p className="text-sm text-gray-400">No genres yet.</p>
            ) : genres.map((genre) => (
              <span key={genre.id} className="flex items-center gap-2 rounded-full border border-white/10 px-3 py-2 text-sm">
                {genre.name}
                <button onClick={() => editGenre(genre)} className="font-bold text-blue-300">Edit</button>
                <button onClick={() => deleteGenre(genre.id)} className="font-bold text-red-400">Delete</button>
              </span>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 bg-neutral-950 p-5">
          <h2 className="text-xl font-black">Cast & Crew</h2>
          <div className="mt-4 flex gap-2">
            <input
              aria-label="Person name"
              value={personName}
              onChange={(event) => setPersonName(event.target.value)}
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black px-4 py-3"
              placeholder="Person name"
            />
            <button onClick={createPerson} className="rounded-xl bg-red-600 px-5 py-3 font-black">Add</button>
          </div>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            {people.length === 0 ? (
              <p className="text-sm text-gray-400">No people yet.</p>
            ) : people.map((person) => (
              <div key={person.id} className="flex items-center justify-between rounded-xl bg-black px-4 py-3 text-sm font-bold">
                <span>{person.name}</span>
                <span className="flex gap-3">
                  <button onClick={() => editPerson(person)} className="text-blue-300">Edit</button>
                  <button onClick={() => deletePerson(person.id)} className="text-red-400">Delete</button>
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
