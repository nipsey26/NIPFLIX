"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminLoginPage() {

  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");

  const [loading, setLoading] = useState(false);



  async function login(e: React.FormEvent) {

    e.preventDefault();

    setLoading(true);
    setError("");


    const response = await fetch(
      "/api/admin/login",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      }
    );


    const data = await response.json();


    if (!response.ok) {

      setError(
        data.error || "Login failed"
      );

      setLoading(false);

      return;
    }


    router.push("/admin");

    router.refresh();

  }



  return (

    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-5">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(229,9,20,.18),_transparent_38%),linear-gradient(135deg,_#090909,_#000)]" />
      <Link href="/" className="absolute left-5 top-6 z-10 text-2xl font-black text-red-600">
        NIPFLIX
      </Link>


      <form
        onSubmit={login}
        className="relative z-10 w-full max-w-md rounded-3xl border border-white/10 bg-black/75 p-6 shadow-2xl backdrop-blur-xl sm:p-8"
      >

        <p className="mb-2 text-xs font-black uppercase tracking-[0.35em] text-red-500">
          NIPFLIX
        </p>
        <h1 className="text-3xl font-black sm:text-4xl">Admin Studio</h1>
        <p className="mb-8 mt-2 text-gray-400">Sign in to manage the platform.</p>



        {error && (

          <div className="
            bg-red-600/20
            text-red-400
            p-3
            rounded-xl
            mb-4
          ">
            {error}
          </div>

        )}



        <input
          type="email"
          placeholder="Admin email"
          autoComplete="email"
          value={email}
          onChange={(e)=>setEmail(e.target.value)}
          className="
            w-full
            bg-black
            border
            border-white/10
            rounded-xl
            p-4
            mb-4
            text-white
          "
        />



        <input
          type="password"
          placeholder="Password"
          autoComplete="current-password"
          value={password}
          onChange={(e)=>setPassword(e.target.value)}
          className="
            w-full
            bg-black
            border
            border-white/10
            rounded-xl
            p-4
            mb-6
            text-white
          "
        />



        <button
          disabled={loading}
          className="
            w-full
            bg-red-600
            hover:bg-red-700
            rounded-xl
            py-4
            font-black
          "
        >
          {loading ? "Signing in..." : "Enter Admin"}
        </button>


      </form>


    </main>

  );

}