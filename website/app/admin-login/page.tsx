"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AuthBackdrop from "@/app/components/AuthBackdrop";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [databaseConfigured, setDatabaseConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/setup-status")
      .then((response) => response.json())
      .then((status) => setDatabaseConfigured(status.database === true))
      .catch(() => setDatabaseConfigured(false));
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Login failed");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Could not connect to the login service.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-[100svh] overflow-hidden text-white">
      <AuthBackdrop />
      <Link href="/" className="absolute left-5 top-6 z-20 text-3xl font-black text-red-600 sm:left-10 sm:top-8">
        NIPFLIX
      </Link>
      <div className="relative z-10 flex min-h-[100svh] items-end px-5 pb-8 pt-24 sm:items-center sm:justify-center sm:px-8 sm:pb-0">
        <form
          onSubmit={submit}
          className="w-full max-w-md rounded-3xl border border-white/10 bg-[#080808]/85 p-6 shadow-[0_30px_100px_rgba(0,0,0,.7)] backdrop-blur-2xl sm:p-8"
        >
          <p className="text-xs font-black uppercase tracking-[0.35em] text-red-500">Admin studio</p>
          <h1 className="mt-3 text-3xl font-black sm:text-4xl">Welcome back</h1>
          <p className="mt-2 text-sm text-gray-400">Sign in to manage NIPFLIX.</p>

          {error && (
            <div role="alert" className="mt-5 rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          )}

          {databaseConfigured === false && (
            <div className="mt-5 rounded-xl border border-yellow-500/25 bg-yellow-500/10 px-4 py-3 text-sm text-yellow-200">
              Database connection is not available in this local environment.
              Existing admin credentials cannot be verified until the real Neon connection is configured.
            </div>
          )}

          <label className="mt-6 block text-sm font-bold text-gray-300" htmlFor="admin-email">Email</label>
          <input
            id="admin-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-2 w-full rounded-xl border border-white/10 bg-white/[.06] px-4 py-4 text-white outline-none transition focus:border-red-500/60"
            placeholder="Admin email"
            required
          />

          <label className="mt-5 block text-sm font-bold text-gray-300" htmlFor="admin-password">Password</label>
          <div className="mt-2 flex rounded-xl border border-white/10 bg-white/[.06] focus-within:border-red-500/60">
            <input
              id="admin-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="min-w-0 flex-1 bg-transparent px-4 py-4 outline-none"
              placeholder="Password"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="px-4 text-sm font-bold text-gray-400"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-7 w-full rounded-xl bg-red-600 py-4 font-black shadow-[0_12px_40px_rgba(229,9,20,.24)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in…" : "Enter Admin Studio"}
          </button>
        </form>
      </div>
    </main>
  );
}
