import Link from "next/link";
import { redirect } from "next/navigation";
import AdminMobileMenu from "./AdminMobileMenu";
import { getCurrentUser } from "@/app/lib/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    redirect("/admin-login");
  }

  return (
    <div className="min-h-screen bg-[#080808] text-white">
      <aside className="fixed bottom-0 left-0 top-0 hidden w-64 flex-col border-r border-white/8 bg-[#0d0d0d] lg:flex">
        <div className="px-7 pb-7 pt-8">
          <Link href="/admin" className="text-3xl font-black tracking-tight text-red-600">
            NIPFLIX
          </Link>
          <p className="mt-2 text-xs font-bold uppercase tracking-[0.28em] text-gray-500">
            Admin Studio
          </p>
        </div>
        <nav className="flex-1 space-y-1 px-4" aria-label="Admin navigation">
          {[
            ["Dashboard", "/admin", "▦"],
            ["Movies", "/admin/movies", "▶"],
            ["TV Shows", "/admin/tv", "TV"],
            ["Media", "/admin/videos", "■"],
            ["Genres & People", "/admin/content", "◎"],
            ["Users", "/admin/users", "●"],
            ["Subscriptions", "/admin/subscriptions", "$"],
            ["Revenue", "/admin/revenue", "↗"],
            ["Analytics", "/admin/analytics", "∿"],
            ["Settings", "/admin/settings", "⚙"],
          ].map(([label, href, icon]) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-gray-300 transition hover:bg-white/6 hover:text-white"
            >
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-white/5 text-xs text-red-400">
                {icon}
              </span>
              {label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-white/8 p-4">
          <Link href="/" className="block rounded-xl border border-white/10 px-4 py-3 text-center text-sm font-bold text-gray-200 hover:border-white/20">
            View NIPFLIX
          </Link>
        </div>
      </aside>

      <div className="fixed left-5 right-5 top-5 z-50 flex justify-between lg:hidden">
        <AdminMobileMenu />
        <Link href="/" className="grid h-16 w-16 place-items-center rounded-2xl bg-red-600 text-xl font-black" aria-label="View NIPFLIX">
          N
        </Link>
      </div>

      <main className="min-h-screen px-5 pb-16 pt-28 lg:ml-64 lg:px-8 lg:pt-8">
        {children}
      </main>
    </div>
  );
}
