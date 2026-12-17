"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";

const links = [
  ["Dashboard", "/admin", "⌂"],
  ["Movies", "/admin/movies", "▶"],
  ["TV Shows", "/admin/tv", "▣"],
  ["Media library", "/admin/videos", "▤"],
  ["Genres & people", "/admin/content", "◎"],
  ["Users", "/admin/users", "◉"],
  ["Subscriptions", "/admin/subscriptions", "◇"],
  ["Revenue", "/admin/revenue", "↗"],
  ["Analytics", "/admin/analytics", "⌁"],
  ["Settings", "/admin/settings", "⚙"],
];

export default function AdminMobileMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-[#151515] text-lg text-white shadow-xl transition hover:bg-white/10"
        aria-expanded={open}
        aria-controls="admin-mobile-navigation"
        aria-label={open ? "Close admin navigation" : "Open admin navigation"}
      >
        {open ? "×" : "☰"}
      </button>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        >
          <nav
            id="admin-mobile-navigation"
            className="absolute bottom-0 left-0 top-0 w-[min(84vw,340px)] overflow-y-auto border-r border-white/10 bg-[#0c0c0e] px-4 pb-8 pt-6 shadow-2xl"
            aria-label="Admin navigation"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-7 px-3">
              <p className="text-2xl font-black tracking-[-.07em] text-red-500">
                NIPFLIX
              </p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[.25em] text-white/40">
                Admin studio
              </p>
            </div>
            <div className="space-y-1">
              {links.map(([label, href, icon]) => {
                const active =
                  pathname === href ||
                  (href !== "/admin" && pathname.startsWith(`${href}/`));
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                      active
                        ? "bg-red-500/10 text-white ring-1 ring-red-400/20"
                        : "text-white/60 hover:bg-white/[.06] hover:text-white"
                    }`}
                  >
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/[.06] text-xs text-red-300">
                      {icon}
                    </span>
                    {label}
                  </Link>
                );
              })}
            </div>
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="mt-7 block rounded-xl border border-white/10 px-4 py-3 text-center text-sm font-semibold text-white/70 transition hover:bg-white/[.06] hover:text-white"
            >
              View NIPFLIX
            </Link>
          </nav>
        </div>
      )}
    </>
  );
}
