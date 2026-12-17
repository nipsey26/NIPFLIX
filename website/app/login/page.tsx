"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AuthBackdrop from "@/app/components/AuthBackdrop";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [databaseConfigured, setDatabaseConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/setup-status")
      .then((response) => response.json())
      .then((status) => setDatabaseConfigured(status.database === true))
      .catch(() => setDatabaseConfigured(false));
  }, []);

  async function login(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error || "Login failed");
        return;
      }
      router.push("/profile");
      router.refresh();
    } catch {
      setMessage("Could not connect to the login service.");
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
          onSubmit={login}
          className="w-full max-w-md rounded-3xl border border-white/10 bg-[#080808]/85 p-6 shadow-[0_30px_100px_rgba(0,0,0,.7)] backdrop-blur-2xl sm:p-8"
        >
          <p className="text-xs font-black uppercase tracking-[0.35em] text-red-500">Member access</p>
          <h1 className="mt-3 text-3xl font-black sm:text-4xl">Sign in</h1>
          <p className="mt-2 text-sm text-gray-400">Continue your NIPFLIX experience.</p>

          {message && (
            <div role="alert" className="mt-5 rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {message}
            </div>
          )}

          {databaseConfigured === false && (
            <div className="mt-5 rounded-xl border border-yellow-500/25 bg-yellow-500/10 px-4 py-3 text-sm text-yellow-200">
              Existing accounts require the real database connection.
              Local login is unavailable until Preview credentials are made available.
            </div>
          )}

          <label className="mt-6 block text-sm font-bold text-gray-300" htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            className="mt-2 w-full rounded-xl border border-white/10 bg-white/[.06] px-4 py-4 outline-none transition focus:border-red-500/60"
            placeholder="you@example.com"
          />

          <label className="mt-5 block text-sm font-bold text-gray-300" htmlFor="password">Password</label>
          <div className="mt-2 flex rounded-xl border border-white/10 bg-white/[.06] focus-within:border-red-500/60">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              className="min-w-0 flex-1 bg-transparent px-4 py-4 outline-none"
              placeholder="Password"
            />
            <button type="button" onClick={() => setShowPassword((value) => !value)} className="px-4 text-sm font-bold text-gray-400" aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <button type="submit" disabled={loading} className="mt-7 w-full rounded-xl bg-red-600 py-4 font-black shadow-[0_12px_40px_rgba(229,9,20,.24)] disabled:cursor-not-allowed disabled:opacity-60">
            {loading ? "Signing in…" : "Sign in"}
          </button>

          <p className="mt-6 text-center text-sm text-gray-400">
            New to NIPFLIX?{" "}
            <Link href="/register" className="font-bold text-white">Create an account</Link>
          </p>
        </form>
      </div>
    </main>
  );
}
