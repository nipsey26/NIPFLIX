"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Season = {
  id: string;
  seasonNumber: number;
  title: string | null;
  episodes: Array<{
    id: string;
    episodeNumber: number;
    title: string;
    published: boolean;
  }>;
};

export default function TVShowManager({
  showId,
  published,
  initialTitle,
  initialDescription,
  initialPoster,
  initialBackdrop,
  initialGenreIds,
  initialSeasons,
}: {
  showId: string;
  published: boolean;
  initialTitle: string;
  initialDescription: string;
  initialPoster: string;
  initialBackdrop: string;
  initialGenreIds: string[];
  initialSeasons: Season[];
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription);
  const [poster, setPoster] = useState(initialPoster);
  const [backdrop, setBackdrop] = useState(initialBackdrop);
  const [genres, setGenres] = useState<Array<{ id: string; name: string }>>([]);
  const [genreIds, setGenreIds] = useState(initialGenreIds);
  const [seasonNumber, setSeasonNumber] = useState("");
  const [seasonTitle, setSeasonTitle] = useState("");
  const [episodeSeasonId, setEpisodeSeasonId] = useState(initialSeasons[0]?.id || "");
  const [episodeNumber, setEpisodeNumber] = useState("");
  const [episodeTitle, setEpisodeTitle] = useState("");

  useEffect(() => {
    fetch("/api/admin/genres")
      .then((response) => response.json())
      .then((data) => {
        if (Array.isArray(data)) setGenres(data);
      })
      .catch(() => undefined);
  }, []);

  async function setShowPublished(value: boolean) {
    const response = await fetch(`/api/admin/tv/${showId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: value, genreIds }),
    });
    const data = await response.json();
    if (!response.ok) setError(data.error || "Could not update TV show");
    else router.refresh();
  }

  async function saveShow() {
    const response = await fetch(`/api/admin/tv/${showId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description,
        poster,
        backdrop,
        published,
        genreIds,
      }),
    });
    const data = await response.json();
    if (!response.ok) setError(data.error || "Could not save TV show");
    else router.refresh();
  }

  async function createSeason() {
    setError("");
    const response = await fetch(`/api/admin/tv/${showId}/seasons`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        seasonNumber: Number(seasonNumber),
        title: seasonTitle,
      }),
    });
    const data = await response.json();
    if (!response.ok) setError(data.error || "Could not create season");
    else {
      setSeasonNumber("");
      setSeasonTitle("");
      router.refresh();
    }
  }

  async function editSeason(seasonId: string, currentNumber: number, currentTitle: string) {
    const numberValue =
      window.prompt("Season number", String(currentNumber)) || "";
    const titleValue =
      window.prompt("Season title", currentTitle)?.trim() || "";
    const releaseDate =
      window.prompt("Season release date (YYYY-MM-DD)", "") || "";
    const response = await fetch(`/api/admin/tv/seasons/${seasonId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        seasonNumber: Number(numberValue),
        title: titleValue,
        releaseDate: releaseDate || undefined,
      }),
    });
    const data = await response.json();
    if (!response.ok) setError(data.error || "Could not edit season");
    else router.refresh();
  }

  async function deleteSeason(seasonId: string) {
    if (!confirm("Delete this season and all episodes?")) return;
    const response = await fetch(`/api/admin/tv/seasons/${seasonId}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      const data = await response.json();
      setError(data.error || "Could not delete season");
      return;
    }
    router.refresh();
  }

  async function publishSeason(seasonId: string, value: boolean) {
    const response = await fetch(`/api/admin/tv/seasons/${seasonId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: value }),
    });
    const data = await response.json();
    if (!response.ok) setError(data.error || "Could not update season");
    else router.refresh();
  }

  async function createEpisode() {
    if (!episodeSeasonId) {
      setError("Select a season first");
      return;
    }
    const response = await fetch(
      `/api/admin/tv/seasons/${episodeSeasonId}/episodes`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          episodeNumber: Number(episodeNumber),
          title: episodeTitle,
        }),
      }
    );
    const data = await response.json();
    if (!response.ok) setError(data.error || "Could not create episode");
    else {
      setEpisodeNumber("");
      setEpisodeTitle("");
      router.refresh();
    }
  }

  async function editEpisode(
    episodeId: string,
    currentTitle: string,
    currentNumber: number
  ) {
    const episodeNumberValue =
      window.prompt("Episode number", String(currentNumber)) || "";
    const titleValue =
      window.prompt("Episode title", currentTitle)?.trim();
    if (!titleValue) return;
    const description =
      window.prompt("Episode description", "") || "";
    const runtimeMinutes =
      window.prompt("Runtime in minutes", "") || "";
    const releaseDate =
      window.prompt("Release date (YYYY-MM-DD)", "") || "";
    const response = await fetch(`/api/admin/tv/episodes/${episodeId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        episodeNumber: Number(episodeNumberValue),
        title: titleValue,
        description,
        runtimeMinutes: runtimeMinutes ? Number(runtimeMinutes) : undefined,
        releaseDate: releaseDate || undefined,
      }),
    });
    const data = await response.json();
    if (!response.ok) setError(data.error || "Could not edit episode");
    else router.refresh();
  }

  async function publishEpisode(episodeId: string, value: boolean) {
    const response = await fetch(`/api/admin/tv/episodes/${episodeId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: value }),
    });
    const data = await response.json();
    if (!response.ok) setError(data.error || "Could not update episode");
    else router.refresh();
  }

  async function deleteEpisode(episodeId: string) {
    if (!confirm("Delete this episode?")) return;
    const response = await fetch(`/api/admin/tv/episodes/${episodeId}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      const data = await response.json();
      setError(data.error || "Could not delete episode");
      return;
    }
    router.refresh();
  }

  async function uploadEpisodeMedia(
    episodeId: string,
    file: File | undefined
  ) {
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    const response = await fetch(
      `/api/admin/tv/episodes/${episodeId}/media`,
      { method: "POST", body: formData }
    );
    const data = await response.json();
    if (!response.ok) setError(data.error || "Could not upload episode media");
    else router.refresh();
  }

  return (
    <div className="space-y-6">
      {error && (
        <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300">
          {error}
        </p>
      )}

      <section className="grid gap-3 rounded-2xl border border-white/10 bg-neutral-950 p-5">
        <input aria-label="TV show title" value={title} onChange={(event) => setTitle(event.target.value)} className="rounded-xl border border-white/10 bg-black px-4 py-3" />
        <textarea aria-label="TV show description" value={description} onChange={(event) => setDescription(event.target.value)} className="min-h-28 rounded-xl border border-white/10 bg-black px-4 py-3" />
        <input aria-label="Poster URL" value={poster} onChange={(event) => setPoster(event.target.value)} className="rounded-xl border border-white/10 bg-black px-4 py-3" placeholder="Poster URL" />
        <input aria-label="Backdrop URL" value={backdrop} onChange={(event) => setBackdrop(event.target.value)} className="rounded-xl border border-white/10 bg-black px-4 py-3" placeholder="Backdrop URL" />
        <div className="flex flex-wrap gap-2">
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
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={saveShow} className="rounded-xl bg-red-600 px-5 py-3 font-black">Save Show</button>
          <button type="button" onClick={() => window.open(`/tv/${showId}`, "_blank", "noopener,noreferrer")} className="rounded-xl border border-white/20 px-5 py-3 font-black">Preview</button>
          <button type="button" onClick={() => setShowPublished(!published)} className="rounded-xl bg-green-600 px-5 py-3 font-black">
            {published ? "Unpublish Show" : "Publish Show"}
          </button>
        </div>
      </section>

      <section className="grid gap-3 rounded-2xl border border-white/10 bg-neutral-950 p-5 md:grid-cols-[140px_1fr_auto]">
        <input aria-label="Season number" type="number" min="0" value={seasonNumber} onChange={(event) => setSeasonNumber(event.target.value)} className="rounded-xl border border-white/10 bg-black px-4 py-3" placeholder="Season" />
        <input aria-label="Season title" value={seasonTitle} onChange={(event) => setSeasonTitle(event.target.value)} className="rounded-xl border border-white/10 bg-black px-4 py-3" placeholder="Season title" />
        <button type="button" onClick={createSeason} className="rounded-xl bg-red-600 px-5 py-3 font-black">Add Season</button>
      </section>

      <section className="grid gap-3 rounded-2xl border border-white/10 bg-neutral-950 p-5 md:grid-cols-[1fr_140px_1fr_auto]">
        <select aria-label="Season" value={episodeSeasonId} onChange={(event) => setEpisodeSeasonId(event.target.value)} className="rounded-xl border border-white/10 bg-black px-4 py-3">
          <option value="">Select season</option>
          {initialSeasons.map((season) => (
            <option key={season.id} value={season.id}>Season {season.seasonNumber}</option>
          ))}
        </select>
        <input aria-label="Episode number" type="number" min="1" value={episodeNumber} onChange={(event) => setEpisodeNumber(event.target.value)} className="rounded-xl border border-white/10 bg-black px-4 py-3" placeholder="Episode" />
        <input aria-label="Episode title" value={episodeTitle} onChange={(event) => setEpisodeTitle(event.target.value)} className="rounded-xl border border-white/10 bg-black px-4 py-3" placeholder="Episode title" />
        <button type="button" onClick={createEpisode} className="rounded-xl bg-red-600 px-5 py-3 font-black">Add Episode</button>
      </section>

      <section className="rounded-2xl border border-white/10 bg-neutral-950 p-5">
        {initialSeasons.length === 0 ? (
          <p className="text-gray-400">Add a season to start adding episodes.</p>
        ) : initialSeasons.map((season) => (
          <article key={season.id} className="mb-5 rounded-xl border border-white/10 p-4">
            <div className="flex flex-wrap justify-between gap-3">
              <h2 className="font-black">Season {season.seasonNumber}{season.title ? ` · ${season.title}` : ""}</h2>
              <span className="flex flex-wrap gap-3">
                <button type="button" onClick={() => editSeason(season.id, season.seasonNumber, season.title || "")} className="text-sm font-bold text-white">Edit</button>
                <button type="button" onClick={() => publishSeason(season.id, true)} className="text-sm font-bold text-green-400">Publish</button>
                <button type="button" onClick={() => publishSeason(season.id, false)} className="text-sm font-bold text-yellow-400">Unpublish</button>
                <button type="button" onClick={() => deleteSeason(season.id)} className="text-sm font-bold text-red-400">Delete</button>
              </span>
            </div>
            {season.episodes.length === 0 ? (
              <p className="mt-3 text-sm text-gray-400">No episodes yet.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {season.episodes.map((episode) => (
                  <li key={episode.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-black px-3 py-3 text-sm">
                    <span>{episode.episodeNumber}. {episode.title}</span>
                    <span className="flex flex-wrap items-center gap-3">
                      <span className={episode.published ? "text-green-400" : "text-yellow-400"}>{episode.published ? "Published" : "Draft"}</span>
                      <button type="button" onClick={() => editEpisode(episode.id, episode.title, episode.episodeNumber)} className="font-bold text-white">Edit</button>
                      <label className="cursor-pointer font-bold text-blue-300">
                        Upload
                        <input type="file" accept="video/*" className="hidden" onChange={(event) => uploadEpisodeMedia(episode.id, event.target.files?.[0])} />
                      </label>
                      <button type="button" onClick={() => publishEpisode(episode.id, !episode.published)} className="font-bold text-green-300">{episode.published ? "Unpublish" : "Publish"}</button>
                      <button type="button" onClick={() => deleteEpisode(episode.id)} className="font-bold text-red-400">Delete</button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </section>
    </div>
  );
}
