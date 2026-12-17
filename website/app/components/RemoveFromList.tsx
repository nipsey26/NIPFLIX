"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function RemoveFromList({
  mediaId,
  mediaType,
}: {
  mediaId: string;
  mediaType: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function removeTitle() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/remove-list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mediaId, mediaType }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not remove this title.");
      }
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not remove this title.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => void removeTitle()}
        disabled={loading}
        className="min-h-9 rounded-full border border-white/10 px-4 text-xs font-semibold text-white/55 transition hover:border-red-400/30 hover:bg-red-500/[.08] hover:text-red-100 disabled:opacity-50"
      >
        {loading ? "Removing…" : "Remove"}
      </button>
      {error && <p role="alert" className="mt-2 text-xs text-red-200">{error}</p>}
    </div>
  );
}
