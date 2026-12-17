"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AuthBackdrop from "@/app/components/AuthBackdrop";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function register(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error || "Registration failed");
        return;
      }
      router.push("/login");
      router.refresh();
    } catch {
      setMessage("Could not connect to the registration service.");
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
          onSubmit={register}
          className="w-full max-w-md rounded-3xl border border-white/10 bg-[#080808]/85 p-6 shadow-[0_30px_100px_rgba(0,0,0,.7)] backdrop-blur-2xl sm:p-8"
        >
          <p className="text-xs font-black uppercase tracking-[0.35em] text-red-500">Join NIPFLIX</p>
          <h1 className="mt-3 text-3xl font-black sm:text-4xl">Create account</h1>
          <p className="mt-2 text-sm text-gray-400">Set up your viewing profile.</p>

          {message && (
            <div role="alert" className="mt-5 rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {message}
            </div>
          )}

          <label className="mt-6 block text-sm font-bold text-gray-300" htmlFor="name">Name</label>
          <input id="name" value={name} onChange={(event) => setName(event.target.value)} required className="mt-2 w-full rounded-xl border border-white/10 bg-white/[.06] px-4 py-4 outline-none focus:border-red-500/60" placeholder="Your name" />

          <label className="mt-5 block text-sm font-bold text-gray-300" htmlFor="register-email">Email</label>
          <input id="register-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required className="mt-2 w-full rounded-xl border border-white/10 bg-white/[.06] px-4 py-4 outline-none focus:border-red-500/60" placeholder="you@example.com" />

          <label className="mt-5 block text-sm font-bold text-gray-300" htmlFor="register-password">Password</label>
          <div className="mt-2 flex rounded-xl border border-white/10 bg-white/[.06] focus-within:border-red-500/60">
            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              minLength={12}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              className="min-w-0 flex-1 bg-transparent px-4 py-4 outline-none"
              placeholder="At least 12 characters"
            />
            <button type="button" onClick={() => setShowPassword((value) => !value)} className="px-4 text-sm font-bold text-gray-400" aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <button type="submit" disabled={loading} className="mt-7 w-full rounded-xl bg-red-600 py-4 font-black shadow-[0_12px_40px_rgba(229,9,20,.24)] disabled:cursor-not-allowed disabled:opacity-60">
            {loading ? "Creating account…" : "Create account"}
          </button>

          <p className="mt-6 text-center text-sm text-gray-400">
            Already a member?{" "}
            <Link href="/login" className="font-bold text-white">Sign in</Link>
          </p>
        </form>
      </div>
    </main>
  );
}
