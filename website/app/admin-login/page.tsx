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
    <main className="relative -mt-24 flex min-h-screen items-center justify-center overflow-hidden px-4 py-12 text-white sm:px-6">
      <AuthBackdrop />
      <Link href="/" className="absolute left-5 top-6 z-20 text-[1.85rem] font-black tracking-[-.08em] text-red-500 sm:left-10 sm:top-8 sm:text-3xl">
        NIPFLIX
      </Link>
      <div className="relative z-10 w-full max-w-[430px]">
        <form
          onSubmit={submit}
          className="w-full rounded-[1.75rem] border border-white/[.12] bg-[#090909]/85 p-6 shadow-[0_35px_110px_rgba(0,0,0,.72)] backdrop-blur-2xl sm:p-9"
        >
          <p className="text-[11px] font-bold uppercase tracking-[.28em] text-red-400">Admin studio</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">Welcome back</h1>
          <p className="mt-2 text-sm text-white/55">Sign in to manage NIPFLIX.</p>

          {error && (
            <div role="alert" className="mt-5 rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          )}

          {databaseConfigured === false && (
            <div className="mt-5 rounded-xl border border-yellow-500/25 bg-yellow-500/10 px-4 py-3 text-sm text-yellow-200">
              Database connection is not available in this local environment.
              Existing admin credentials require the real Neon connection.
            </div>
          )}

          <label className="mt-6 block text-sm font-bold text-gray-300" htmlFor="admin-email">Email</label>
          <input
            id="admin-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-2 min-h-12 w-full rounded-xl border border-white/10 bg-white/[.055] px-4 text-base text-white outline-none transition focus:border-red-400/65"
            placeholder="Admin email"
            required
          />

          <label className="mt-5 block text-sm font-bold text-gray-300" htmlFor="admin-password">Password</label>
          <div className="mt-2 flex min-h-12 rounded-xl border border-white/10 bg-white/[.055] focus-within:border-red-400/65">
            <input
              id="admin-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="min-w-0 flex-1 bg-transparent px-4 text-base outline-none"
              placeholder="Password"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="rounded-r-xl px-4 text-xs font-semibold text-white/55 transition hover:text-white"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-7 min-h-12 w-full rounded-full bg-red-600 px-5 text-sm font-bold tracking-wide shadow-[0_12px_42px_rgba(229,9,20,.22)] transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-55"
          >
            {loading ? "Signing in…" : "Enter Admin Studio"}
          </button>
        </form>
      </div>
    </main>
  );
}
