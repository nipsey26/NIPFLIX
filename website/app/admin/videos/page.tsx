"use client";

import { useEffect, useState } from "react";

type Upload = {
  id: string;
  provider: string;
  status: string;
  providerVideoId: string | null;
  verifiedAt: string | null;
  failureReason: string | null;
  createdAt: string;
  movie: { id: string; title: string } | null;
  episode: { id: string; title: string; episodeNumber: number } | null;
};

export default function VideoLibraryPage() {
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bunnyStatus, setBunnyStatus] = useState<"unknown" | "configured" | "setup-required">("unknown");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [mediaResponse, bunnyResponse] = await Promise.all([
        fetch("/api/admin/media"),
        fetch("/api/admin/videos"),
      ]);

      if (mediaResponse.ok) {
        const media = await mediaResponse.json();
        setUploads(media.items || []);
      } else {
        const media = await mediaResponse.json();
        throw new Error(media.error || "Could not load media history");
      }

      setBunnyStatus(bunnyResponse.ok ? "configured" : "setup-required");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load media");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function removeUpload(id: string) {
    if (!confirm("Delete this media upload record?")) return;
    const response = await fetch(`/api/admin/media/${id}`, { method: "DELETE" });
    if (response.ok) await load();
  }

  return (
    <main className="space-y-8">
      <header>
        <p className="text-sm font-black uppercase tracking-[0.35em] text-red-500">Media</p>
        <h1 className="mt-2 text-4xl font-black md:text-5xl">Media Library</h1>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        <StatusCard title="Bunny Stream" value={
          bunnyStatus === "configured"
            ? "Credentials accepted"
            : bunnyStatus === "setup-required"
              ? "Setup required"
              : "Checking"
        } />
        <StatusCard title="Uploads" value={String(uploads.length)} />
        <StatusCard
          title="Verified"
          value={String(uploads.filter((upload) => upload.status === "READY" && upload.verifiedAt).length)}
        />
      </section>

      {error && (
        <p role="alert" className="rounded-2xl border border-yellow-500/30 bg-yellow-500/10 p-5 text-yellow-200">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-gray-400">Loading media history...</p>
      ) : uploads.length === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-neutral-950 p-10 text-center text-gray-400">
          No media uploads exist yet. Upload from a movie or episode edit screen.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-neutral-950">
          <table className="w-full min-w-[760px] text-left">
            <thead className="border-b border-white/10 text-xs uppercase text-gray-500">
              <tr>
                <th className="p-4">Association</th>
                <th className="p-4">Provider</th>
                <th className="p-4">Status</th>
                <th className="p-4">Created</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {uploads.map((upload) => (
                <tr key={upload.id} className="border-b border-white/10">
                  <td className="p-4">
                    {upload.movie?.title ||
                      (upload.episode
                        ? `${upload.episode.title} · Episode ${upload.episode.episodeNumber}`
                        : "Unassociated")}
                  </td>
                  <td className="p-4">{upload.provider}</td>
                  <td className="p-4">
                    <span className={
                      upload.status === "READY" && upload.verifiedAt
                        ? "text-green-400"
                        : upload.status === "FAILED"
                          ? "text-red-400"
                          : "text-yellow-400"
                    }>
                      {upload.status === "READY" && upload.verifiedAt ? "Verified" : upload.status}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-gray-400">
                    {new Date(upload.createdAt).toLocaleDateString()}
                  </td>
                  <td className="p-4">
                    <button onClick={() => removeUpload(upload.id)} className="font-bold text-red-400">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

function StatusCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-neutral-950 p-5">
      <p className="text-xs text-gray-400">{title}</p>
      <p className="mt-2 text-xl font-black">{value}</p>
    </div>
  );
}
