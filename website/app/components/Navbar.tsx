"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Navbar() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  function submitSearch() {
    const query = search.trim();
    if (!query) return;
    router.push(`/search?q=${encodeURIComponent(query)}`);
    setSearch("");
    setOpen(false);
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-black/75 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-[1600px] items-center gap-5 px-5 md:px-10">
        <Link href="/" className="shrink-0 text-3xl font-black tracking-tight text-red-600 md:text-4xl" aria-label="NIPFLIX home">
          NIPFLIX
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-bold text-gray-300 md:flex" aria-label="Primary navigation">
          <Link className="transition hover:text-white" href="/">Home</Link>
          <Link className="transition hover:text-white" href="/search">Browse</Link>
          <Link className="transition hover:text-white" href="/public-domain">Public Domain</Link>
          <Link className="transition hover:text-white" href="/tv-shows">TV Shows</Link>
          <Link className="transition hover:text-white" href="/my-list">My List</Link>
        </nav>

        <form
          className="ml-auto hidden w-full max-w-sm lg:block"
          onSubmit={(event) => {
            event.preventDefault();
            submitSearch();
          }}
        >
          <label className="sr-only" htmlFor="site-search">Search NIPFLIX</label>
          <input
            id="site-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Titles, people, genres"
            className="w-full rounded-full border border-white/10 bg-white/8 px-5 py-3 text-sm text-white placeholder:text-gray-500"
          />
        </form>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <Link href="/login" className="hidden rounded-full px-4 py-2 text-sm font-bold text-gray-200 hover:text-white sm:block">
            Sign in
          </Link>
          <Link href="/profile" className="grid h-10 w-10 place-items-center rounded-full bg-red-600 text-sm font-black" aria-label="Profiles">
            P
          </Link>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="grid h-10 w-10 place-items-center rounded-full border border-white/10 md:hidden"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? "×" : "☰"}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-white/10 bg-black/95 px-5 py-5 md:hidden" aria-label="Mobile navigation">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              submitSearch();
            }}
            className="mb-5"
          >
            <label className="sr-only" htmlFor="mobile-site-search">Search NIPFLIX</label>
            <input
              id="mobile-site-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search titles"
              className="w-full rounded-xl border border-white/10 bg-white/8 px-4 py-3"
            />
          </form>
          <div className="grid gap-1 text-lg font-bold">
            <Link onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 hover:bg-white/5" href="/">Home</Link>
            <Link onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 hover:bg-white/5" href="/search">Browse</Link>
            <Link onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 hover:bg-white/5" href="/public-domain">Public Domain</Link>
            <Link onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 hover:bg-white/5" href="/tv-shows">TV Shows</Link>
            <Link onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 hover:bg-white/5" href="/my-list">My List</Link>
            <Link onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 hover:bg-white/5" href="/profile">Profiles</Link>
            <Link onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 hover:bg-white/5" href="/login">Sign in</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
