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

  async function login(event: React.FormEvent<HTMLFormElement>) {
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
        setMessage(data.error || "Login failed. Please try again.");
        return;
      }
      router.push("/profile");
      router.refresh();
    } catch {
      setMessage("Could not connect to the login service. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative -mt-24 flex min-h-screen items-center justify-center overflow-hidden px-4 py-12 text-white sm:px-6">
      <AuthBackdrop />
      <Link
        href="/"
        className="absolute left-5 top-6 z-20 text-[1.85rem] font-black tracking-[-.08em] text-red-500 sm:left-10 sm:top-8 sm:text-3xl"
      >
        NIPFLIX
      </Link>
      <div className="relative z-10 w-full max-w-[430px]">
        <form
          onSubmit={login}
          className="rounded-[1.75rem] border border-white/[.12] bg-[#090909]/85 p-6 shadow-[0_35px_110px_rgba(0,0,0,.72)] backdrop-blur-2xl sm:p-9"
        >
          <p className="text-[11px] font-bold uppercase tracking-[.28em] text-red-400">
            Welcome back
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">
            Sign in to NIPFLIX
          </h1>
          <p className="mt-2 text-sm leading-6 text-white/55">
            Pick up where your next great story begins.
          </p>

          {message && (
            <div role="alert" className="mt-5 rounded-xl border border-red-400/25 bg-red-400/[.08] px-4 py-3 text-sm text-red-100">
              {message}
            </div>
          )}

          {databaseConfigured === false && (
            <div role="status" className="mt-5 rounded-xl border border-amber-200/20 bg-amber-200/[.07] px-4 py-3 text-sm leading-5 text-amber-100/90">
              Sign-in is temporarily unavailable because this preview has no
              database connection. Your account has not been changed.
            </div>
          )}

          <label className="mt-6 block text-sm font-medium text-white/80" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            className="mt-2 min-h-12 w-full rounded-xl border border-white/10 bg-white/[.055] px-4 text-base outline-none transition placeholder:text-white/30 focus:border-red-400/65 focus:bg-white/[.08]"
            placeholder="you@example.com"
          />

          <label className="mt-5 block text-sm font-medium text-white/80" htmlFor="password">
            Password
          </label>
          <div className="mt-2 flex min-h-12 rounded-xl border border-white/10 bg-white/[.055] transition focus-within:border-red-400/65 focus-within:bg-white/[.08]">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              className="min-w-0 flex-1 bg-transparent px-4 text-base outline-none placeholder:text-white/30"
              placeholder="Password"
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
            disabled={loading || databaseConfigured === false}
            className="mt-7 min-h-12 w-full rounded-full bg-red-600 px-5 text-sm font-bold tracking-wide shadow-[0_12px_42px_rgba(229,9,20,.22)] transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-55"
          >
            {loading ? "Signing in…" : databaseConfigured === false ? "Sign-in unavailable" : "Sign in"}
          </button>

          <p className="mt-6 text-center text-sm text-white/50">
            New to NIPFLIX?{" "}
            <Link href="/register" className="font-semibold text-white transition hover:text-red-300">
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}
