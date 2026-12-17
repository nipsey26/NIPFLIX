import Link from "next/link";
import { redirect } from "next/navigation";
import AdminMobileMenu from "./AdminMobileMenu";
import { getCurrentUser } from "@/app/lib/auth";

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

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let user;
  try {
    user = await getCurrentUser();
  } catch {
    return (
      <main className="-mt-24 flex min-h-screen items-center justify-center bg-[#080808] px-6 text-center text-white">
        <div className="max-w-md">
          <p className="text-xs font-bold uppercase tracking-[.28em] text-red-400">
            NIPFLIX Admin
          </p>
          <h1 className="mt-4 text-2xl font-semibold">
            Admin access cannot be verified
          </h1>
          <p className="mt-3 text-sm leading-6 text-white/55">
            The existing account database is unavailable. The dashboard remains
            protected until authorization can be checked.
          </p>
          <Link
            href="/admin-login"
            className="mt-6 inline-flex min-h-11 items-center rounded-full border border-white/20 px-5 text-sm font-semibold hover:bg-white/10"
          >
            Return to admin sign in
          </Link>
        </div>
      </main>
    );
  }

  if (!user || user.role !== "ADMIN") {
    redirect("/admin-login");
  }

  return (
    <div className="-mt-24 min-h-screen bg-[#080808] text-white">
      <aside className="fixed bottom-0 left-0 top-0 hidden w-[258px] flex-col border-r border-white/[.07] bg-[#0c0c0e] lg:flex">
        <div className="px-7 pb-7 pt-8">
          <Link
            href="/admin"
            className="text-[1.8rem] font-black tracking-[-.08em] text-red-500"
          >
            NIPFLIX
          </Link>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[.25em] text-white/40">
            Admin studio
          </p>
        </div>
        <nav className="flex-1 space-y-1 px-3" aria-label="Admin navigation">
          {links.map(([label, href, icon]) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-white/60 transition hover:bg-white/[.06] hover:text-white"
            >
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/[.06] text-xs text-red-300">
                {icon}
              </span>
              {label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-white/[.07] p-4">
          <Link
            href="/"
            className="block rounded-xl border border-white/10 px-4 py-3 text-center text-sm font-semibold text-white/65 transition hover:bg-white/[.06] hover:text-white"
          >
            View NIPFLIX
          </Link>
        </div>
      </aside>

      <div className="fixed left-4 right-4 top-4 z-50 flex items-center justify-between lg:hidden">
        <AdminMobileMenu />
        <Link
          href="/"
          className="text-xl font-black tracking-[-.07em] text-red-500"
          aria-label="View NIPFLIX"
        >
          NIPFLIX
        </Link>
      </div>

      <main className="min-h-screen px-5 pb-16 pt-24 lg:ml-[258px] lg:px-9 lg:pt-9">
        {children}
      </main>
    </div>
  );
}
