"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

type Profile = {
  id: string;
  name: string;
  avatar: string;
  kids: boolean;
};

const avatars = ["😀", "😎", "🤖", "🦁", "🐼", "🐯", "🐸", "👑"];

export default function ProfilePage() {
  const router = useRouter();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(avatars[0]);
  const [kids, setKids] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const loadProfiles = useCallback(async () => {
    try {
      const response = await fetch("/api/profile");
      if (response.status === 401) {
        router.push("/login");
        return;
      }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load profiles");
      setProfiles(Array.isArray(data) ? data : []);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load profiles");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    let active = true;
    fetch("/api/profile")
      .then(async (response) => {
        const data = await response.json();
        if (response.status === 401) {
          router.push("/login");
          return [];
        }
        if (!response.ok) {
          throw new Error(data.error || "Could not load profiles");
        }
        return Array.isArray(data) ? data as Profile[] : [];
      })
      .then((items) => {
        if (active) setProfiles(items);
      })
      .catch((error: unknown) => {
        if (active) {
          setMessage(
            error instanceof Error ? error.message : "Could not load profiles"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  async function createProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setMessage("Enter a profile name.");
      return;
    }

    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/profile/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmedName, avatar, kids }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not create profile");
      setName("");
      setKids(false);
      setAvatar(avatars[0]);
      await loadProfiles();
      setMessage("Profile created.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not create profile");
    } finally {
      setSaving(false);
    }
  }

  async function selectProfile(id: string) {
    setMessage("");
    try {
      const response = await fetch("/api/profile/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileId: id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not select profile");
      router.push("/");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not select profile");
    }
  }

  async function deleteProfile(id: string) {
    if (!window.confirm("Delete this profile and its profile-specific list?")) return;
    setMessage("");
    try {
      const response = await fetch("/api/profile/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not delete profile");
      await loadProfiles();
      setMessage("Profile deleted.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not delete profile");
    }
  }

  async function logout() {
    setMessage("");
    try {
      const response = await fetch("/api/logout", { method: "POST" });
      if (!response.ok) throw new Error("Could not sign out. Please try again.");
      router.push("/login");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not sign out");
    }
  }

  return (
    <main className="min-h-screen bg-[#080808] px-5 pb-20 pt-32 text-white md:px-10">
      <section className="mx-auto max-w-[1180px]">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[.28em] text-red-400">
            Your NIPFLIX
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-.04em] md:text-6xl">
            Who&apos;s watching?
          </h1>
          <p className="mt-3 text-sm text-white/50">
            Choose a profile to continue to your library.
          </p>
        </div>

        {message && (
          <p role="status" className="mx-auto mt-6 max-w-xl rounded-xl border border-white/10 bg-white/[.04] px-4 py-3 text-center text-sm text-white/75">
            {message}
          </p>
        )}

        {loading ? (
          <p className="py-16 text-center text-sm text-white/45">Loading profiles…</p>
        ) : profiles.length === 0 ? (
          <p className="py-12 text-center text-sm text-white/50">
            No profiles exist yet. Create one below to get started.
          </p>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {profiles.map((profile) => (
              <article
                key={profile.id}
                className="rounded-2xl border border-white/[.08] bg-white/[.025] p-4 text-center transition hover:border-white/20 sm:p-5"
              >
                <div className="mx-auto grid aspect-square w-full max-w-[150px] place-items-center rounded-2xl bg-[radial-gradient(circle_at_30%_20%,rgba(229,9,20,.3),transparent_65%),#151517] text-5xl sm:text-6xl">
                  {profile.avatar || "●"}
                </div>
                <h2 className="mt-4 truncate text-base font-semibold">{profile.name}</h2>
                {profile.kids && (
                  <p className="mt-1 text-xs text-white/45">Kids profile</p>
                )}
                <button
                  type="button"
                  onClick={() => void selectProfile(profile.id)}
                  className="mt-4 min-h-10 w-full rounded-full bg-white px-3 text-sm font-bold text-black transition hover:bg-white/85"
                >
                  Use profile
                </button>
                <button
                  type="button"
                  onClick={() => void deleteProfile(profile.id)}
                  className="mt-2 min-h-9 w-full rounded-full px-3 text-xs font-semibold text-white/45 transition hover:bg-red-500/10 hover:text-red-200"
                >
                  Delete profile
                </button>
              </article>
            ))}
          </div>
        )}

        <div className="mx-auto mt-10 grid max-w-3xl gap-5 lg:grid-cols-[1fr_auto]">
          <form
            onSubmit={createProfile}
            className="rounded-2xl border border-white/[.08] bg-white/[.025] p-5 sm:p-6"
          >
            <h2 className="text-xl font-semibold">Add a profile</h2>
            <label htmlFor="profile-name" className="mt-5 block text-sm font-medium text-white/70">
              Profile name
            </label>
            <input
              id="profile-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={50}
              required
              className="mt-2 min-h-11 w-full rounded-xl border border-white/10 bg-black/30 px-4 outline-none focus:border-white/30"
              placeholder="Name"
            />
            <p className="mt-5 text-xs font-semibold uppercase tracking-[.15em] text-white/45">
              Choose an avatar
            </p>
            <div className="mt-3 grid grid-cols-8 gap-2">
              {avatars.map((item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => setAvatar(item)}
                  className={`grid aspect-square place-items-center rounded-xl border text-xl transition ${
                    avatar === item
                      ? "border-red-400/60 bg-red-500/10"
                      : "border-white/10 bg-white/[.03] hover:bg-white/[.08]"
                  }`}
                  aria-label={`Choose ${item} avatar`}
                  aria-pressed={avatar === item}
                >
                  {item}
                </button>
              ))}
            </div>
            <label className="mt-5 flex items-center gap-3 text-sm text-white/65">
              <input
                type="checkbox"
                checked={kids}
                onChange={(event) => setKids(event.target.checked)}
                className="h-4 w-4 accent-red-500"
              />
              Kids profile
            </label>
            <button
              type="submit"
              disabled={saving}
              className="mt-6 min-h-11 w-full rounded-full bg-red-600 px-5 text-sm font-bold transition hover:bg-red-500 disabled:opacity-50"
            >
              {saving ? "Creating…" : "Create profile"}
            </button>
          </form>

          <div className="flex flex-col gap-3 lg:pt-1">
            <Link
              href="/account"
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/15 px-5 text-sm font-semibold text-white/75 transition hover:bg-white/[.06] hover:text-white"
            >
              Account settings
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              className="min-h-11 rounded-full border border-white/15 px-5 text-sm font-semibold text-white/75 transition hover:border-red-400/30 hover:bg-red-500/[.08] hover:text-white"
            >
              Sign out
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
