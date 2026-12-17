"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Account = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export default function AccountPage() {
  const router = useRouter();
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/me")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error("Sign in to manage your account.");
        setAccount(data.user);
      })
      .catch((caught) =>
        setError(caught instanceof Error ? caught.message : "Could not load account.")
      )
      .finally(() => setLoading(false));
  }, []);

  async function logout() {
    setError("");
    try {
      const response = await fetch("/api/logout", { method: "POST" });
      if (!response.ok) throw new Error("Could not sign out. Please try again.");
      router.push("/login");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not sign out.");
    }
  }

  return (
    <main className="-mt-24 min-h-screen bg-[#080808] px-5 pb-20 pt-32 text-white">
      <section className="mx-auto max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[.28em] text-red-400">
          NIPFLIX account
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-.04em] md:text-5xl">
          Account settings
        </h1>

        {loading ? (
          <p className="mt-8 text-sm text-white/45">Loading account…</p>
        ) : account ? (
          <section className="mt-8 rounded-2xl border border-white/[.08] bg-white/[.025] p-6 sm:p-8">
            <dl className="grid gap-6 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[.15em] text-white/40">
                  Name
                </dt>
                <dd className="mt-2 font-semibold">{account.name}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[.15em] text-white/40">
                  Email
                </dt>
                <dd className="mt-2 break-all font-semibold">{account.email}</dd>
              </div>
            </dl>
            <div className="mt-8 flex flex-wrap gap-3 border-t border-white/[.08] pt-6">
              <Link
                href="/profile"
                className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-5 text-sm font-semibold text-white/75 transition hover:bg-white/[.06] hover:text-white"
              >
                Manage profiles
              </Link>
              <button
                type="button"
                onClick={() => void logout()}
                className="min-h-11 rounded-full bg-red-600 px-5 text-sm font-bold transition hover:bg-red-500"
              >
                Sign out
              </button>
            </div>
          </section>
        ) : (
          <section className="mt-8 rounded-2xl border border-white/[.08] bg-white/[.025] p-6">
            <p className="text-sm text-white/60">{error || "Sign in to manage your account."}</p>
            <Link
              href="/login"
              className="mt-5 inline-flex min-h-11 items-center rounded-full bg-white px-5 text-sm font-bold text-black"
            >
              Sign in
            </Link>
          </section>
        )}
        {error && account && (
          <p role="alert" className="mt-4 text-sm text-red-200">{error}</p>
        )}
      </section>
    </main>
  );
}
