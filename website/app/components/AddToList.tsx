"use client";

import { useState } from "react";

type ListTitle = {
  id: string;
  title: string;
  poster?: string | null;
  poster_path?: string | null;
  description?: string | null;
  overview?: string | null;
  mediaType?: "movie" | "tv";
};

export default function AddToList({ movie }: { movie: ListTitle }) {
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [added, setAdded] = useState(false);

  async function addTitle() {
    setSaving(true);
    setStatus("");

    try {
      const response = await fetch("/api/my-list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mediaId: movie.id,
          mediaType: movie.mediaType || "movie",
          title: movie.title,
          posterPath: movie.poster || movie.poster_path || "",
          overview: movie.description || movie.overview || "",
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setStatus(data.error || "Could not add this title.");
        return;
      }

      setAdded(true);
      setStatus(data.message || "Added to My List");
    } catch {
      setStatus("Could not connect to My List.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => void addTitle()}
        disabled={saving || added}
        className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 bg-white/[.08] px-6 text-sm font-semibold text-white transition hover:bg-white/[.15] disabled:cursor-default disabled:opacity-70"
      >
        <span aria-hidden="true">{added ? "✓" : "+"}</span>
        {saving ? "Adding…" : added ? "In My List" : "My List"}
      </button>
      {status && (
        <p role="status" className="mt-2 text-xs text-white/60">
          {status}
        </p>
      )}
    </div>
  );
}
