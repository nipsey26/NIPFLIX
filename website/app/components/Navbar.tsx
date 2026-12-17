"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function Navbar() {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [userName, setUserName] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/me")
      .then(async (response) => {
        if (!response.ok) return null;
        const data = await response.json();
        return typeof data.user?.name === "string" ? data.user.name : null;
      })
      .then((name) => {
        if (active) setUserName(name);
      })
      .catch(() => {
        if (active) setUserName(null);
      });

    return () => {
      active = false;
    };
  }, []);

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = search.trim();
    if (!query) return;
    router.push(`/search?q=${encodeURIComponent(query)}`);
    setSearch("");
    setMenuOpen(false);
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[.06] bg-[#080808]/80 backdrop-blur-2xl">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-5 px-4 sm:px-6 md:h-[76px] md:px-10">
        <Link
          href="/"
          className="shrink-0 text-[1.65rem] font-black tracking-[-.08em] text-red-500 md:text-[1.9rem]"
          aria-label="NIPFLIX home"
        >
          NIPFLIX
        </Link>

        <nav
          className="hidden items-center gap-6 text-sm font-medium text-white/65 lg:flex"
          aria-label="Primary navigation"
        >
          <Link className="transition hover:text-white" href="/">Home</Link>
          <Link className="transition hover:text-white" href="/search">Movies</Link>
          <Link className="transition hover:text-white" href="/tv-shows">Series</Link>
          <Link className="transition hover:text-white" href="/public-domain">Classics</Link>
          <Link className="transition hover:text-white" href="/my-list">My List</Link>
        </nav>

        <form
          className="ml-auto hidden w-full max-w-[330px] lg:block"
          onSubmit={submitSearch}
          role="search"
        >
          <label className="sr-only" htmlFor="site-search">Search NIPFLIX</label>
          <input
            id="site-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search titles"
            className="w-full rounded-full border border-white/10 bg-white/[.045] px-4 py-2.5 text-sm text-white placeholder:text-white/35 transition focus:border-white/30 focus:bg-white/[.08]"
          />
        </form>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <Link
            href={userName ? "/profile" : "/login"}
            className="hidden rounded-full px-3 py-2 text-sm font-semibold text-white/75 transition hover:text-white sm:block"
          >
            {userName ? "Profiles" : "Sign in"}
          </Link>
          <div className="relative">
            <button
              type="button"
              onClick={() => setAccountOpen((open) => !open)}
              className="grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-white/[.08] text-sm font-bold text-white transition hover:bg-white/[.15]"
              aria-expanded={accountOpen}
              aria-haspopup="menu"
              aria-label="Account menu"
            >
              {userName?.trim().charAt(0).toUpperCase() || "N"}
            </button>
            {accountOpen && (
              <div
                className="absolute right-0 top-12 w-48 rounded-2xl border border-white/10 bg-[#151515] p-2 shadow-2xl"
                role="menu"
              >
                {userName ? (
                  <>
                    <Link role="menuitem" onClick={() => setAccountOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm hover:bg-white/[.08]" href="/profile">Profiles</Link>
                    <Link role="menuitem" onClick={() => setAccountOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm hover:bg-white/[.08]" href="/account">Account settings</Link>
                  </>
                ) : (
                  <>
                    <Link role="menuitem" onClick={() => setAccountOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm hover:bg-white/[.08]" href="/login">Sign in</Link>
                    <Link role="menuitem" onClick={() => setAccountOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm hover:bg-white/[.08]" href="/register">Create account</Link>
                  </>
                )}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-lg text-white/80 lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? "×" : "☰"}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-navigation"
          className="border-t border-white/[.08] bg-[#0b0b0b]/[.98] px-4 pb-5 pt-4 lg:hidden"
          aria-label="Mobile navigation"
        >
          <form onSubmit={submitSearch} role="search" className="mb-3">
            <label className="sr-only" htmlFor="mobile-site-search">Search NIPFLIX</label>
            <input
              id="mobile-site-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search titles"
              className="w-full rounded-xl border border-white/10 bg-white/[.05] px-4 py-3 text-white placeholder:text-white/35"
            />
          </form>
          <div className="grid gap-1 text-[15px] font-medium">
            {[
              ["Home", "/"],
              ["Movies", "/search"],
              ["Series", "/tv-shows"],
              ["Classics", "/public-domain"],
              ["My List", "/my-list"],
              [userName ? "Account" : "Sign in", userName ? "/account" : "/login"],
            ].map(([label, href]) => (
              <Link
                key={href}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3 py-3 text-white/75 transition hover:bg-white/[.06] hover:text-white"
                href={href}
              >
                {label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
