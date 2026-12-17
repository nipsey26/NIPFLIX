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
        if (!response.ok) throw new Error("Sign in to manage your account");
        setAccount(data.user);
      })
      .catch((caught) => setError(caught instanceof Error ? caught.message : "Could not load account"))
      .finally(() => setLoading(false));
  }, []);

  async function logout() {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  if (loading) {
    return <main className="min-h-screen px-5 pt-32 text-center text-gray-400">Loading account...</main>;
  }

  if (!account) {
    return (
      <main className="min-h-screen px-5 pt-32 text-center">
        <h1 className="text-3xl font-black">Account access required</h1>
        <p className="mt-3 text-gray-400">{error}</p>
        <Link href="/login" className="mt-6 inline-block rounded-xl bg-red-600 px-6 py-3 font-black">
          Sign in
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-5 pb-16 pt-32">
      <h1 className="text-4xl font-black">Account settings</h1>
      <section className="mt-8 rounded-2xl border border-white/10 bg-neutral-950 p-6">
        <dl className="grid gap-5 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-gray-500">Name</dt>
            <dd className="mt-1 font-bold">{account.name}</dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Email</dt>
            <dd className="mt-1 font-bold">{account.email}</dd>
          </div>
        </dl>
      </section>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/profile" className="rounded-xl border border-white/15 px-5 py-3 font-bold">
          Manage profiles
        </Link>
        <button type="button" onClick={logout} className="rounded-xl bg-red-600 px-5 py-3 font-black">
          Sign out
        </button>
      </div>
    </main>
  );
}
