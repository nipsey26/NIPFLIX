"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type TVShow = {
  id: string;
  title: string;
  poster: string | null;
  published: boolean;
  seasons: Array<{ episodes: unknown[] }>;
};

export default function TVAdminPage() {
  const [items, setItems] = useState<TVShow[]>([]);
  const [title, setTitle] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/tv?search=${encodeURIComponent(search)}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load TV shows");
      setItems(data.items || []);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load TV shows");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function createShow() {
    if (!title.trim()) return;
    setError("");
    const response = await fetch("/api/admin/tv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "Could not create TV show");
      return;
    }
    setTitle("");
    await load();
  }

  async function removeShow(id: string) {
    if (!confirm("Delete this TV show and all seasons and episodes?")) return;
    const response = await fetch(`/api/admin/tv/${id}`, { method: "DELETE" });
    if (!response.ok) {
      const data = await response.json();
      setError(data.error || "Could not delete TV show");
      return;
    }
    await load();
  }

  return (
    <main className="space-y-8">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.35em] text-red-500">Library</p>
          <h1 className="mt-2 text-4xl font-black md:text-5xl">TV Shows</h1>
        </div>
        <div className="flex gap-3">
          <input
            aria-label="Search TV shows"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="min-w-0 flex-1 rounded-xl border border-white/10 bg-neutral-950 px-4 py-3"
            placeholder="Search shows"
          />
          <button onClick={load} className="rounded-xl bg-neutral-800 px-5 font-bold">
            Search
          </button>
        </div>
      </div>

      <section className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-neutral-950 p-5 sm:flex-row">
        <input
          aria-label="New TV show title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="flex-1 rounded-xl border border-white/10 bg-black px-4 py-3"
          placeholder="New TV show title"
        />
        <button onClick={createShow} className="rounded-xl bg-red-600 px-6 py-3 font-black">
          Create Show
        </button>
      </section>

      {error && <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">{error}</p>}
      {loading ? (
        <p className="text-gray-400">Loading TV shows...</p>
      ) : items.length === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-neutral-950 p-10 text-center text-gray-400">
          No TV shows yet.
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((show) => (
            <article key={show.id} className="overflow-hidden rounded-2xl border border-white/10 bg-neutral-950">
              {show.poster ? (
                <img src={show.poster} alt="" className="h-52 w-full object-cover" />
              ) : (
                <div className="flex h-52 items-center justify-center bg-neutral-900 text-gray-600">No artwork</div>
              )}
              <div className="p-4">
                <h2 className="font-black">{show.title}</h2>
                <p className="mt-2 text-sm text-gray-400">
                  {show.seasons.length} seasons · {show.seasons.reduce((total, season) => total + season.episodes.length, 0)} episodes
                </p>
                <p className={`mt-2 text-xs font-bold ${show.published ? "text-green-400" : "text-yellow-400"}`}>
                  {show.published ? "Published" : "Draft"}
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Link href={`/admin/tv/${show.id}`} className="rounded-xl bg-white py-2 text-center text-sm font-black text-black">
                    Manage
                  </Link>
                  <button onClick={() => removeShow(show.id)} className="rounded-xl bg-red-600 py-2 text-sm font-black">
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
