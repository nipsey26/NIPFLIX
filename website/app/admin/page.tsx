import Link from "next/link";
import { getCurrentUser } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";

export default async function AdminDashboard() {
  return (
    <main className="space-y-8">
      <header className="flex flex-col justify-between gap-5 border-b border-white/[.08] pb-7 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.28em] text-red-400">
            NIPFLIX Admin Studio
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-.04em] sm:text-5xl">
            Content overview
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/50">
            Manage the catalog, publishing, and media processing from one
            workspace.
          </p>
        </div>
        <Link
          href="/admin/movies/new"
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-red-600 px-5 text-sm font-bold transition hover:bg-red-500"
        >
          Add a title <span className="ml-2" aria-hidden="true">+</span>
        </Link>
      </header>

      <AdminDashboardData />

      <section>
        <div className="mb-4">
          <h2 className="text-xl font-semibold tracking-tight">Management</h2>
          <p className="mt-1 text-sm text-white/45">
            Open a workspace to manage its records.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardLink href="/admin/movies" title="Movies" description="Create, edit, publish, and feature" />
          <DashboardLink href="/admin/tv" title="TV shows" description="Shows, seasons, and episodes" />
          <DashboardLink href="/admin/videos" title="Media library" description="Uploads and processing status" />
          <DashboardLink href="/admin/users" title="Users" description="Accounts and profiles" />
        </div>
      </section>
    </main>
  );
}

async function AdminDashboardData() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") return null;

  let stats: [string, number][] = [];
  let recentMovies: Array<{
    id: string;
    title: string;
    published: boolean;
    updatedAt: Date;
  }> = [];
  let recentShows: Array<{
    id: string;
    title: string;
    published: boolean;
    updatedAt: Date;
  }> = [];
  let databaseUnavailable = false;

  try {
    const [
      movies,
      tvShows,
      episodes,
      publishedMovies,
      publishedShows,
      publishedEpisodes,
      pendingUploads,
      failedUploads,
    ] = await Promise.all([
      prisma.movie.count(),
      prisma.tVShow.count(),
      prisma.episode.count(),
      prisma.movie.count({ where: { published: true } }),
      prisma.tVShow.count({ where: { published: true } }),
      prisma.episode.count({ where: { published: true } }),
      prisma.mediaUpload.count({ where: { status: { in: ["PENDING", "PROCESSING"] } } }),
      prisma.mediaUpload.count({ where: { status: "FAILED" } }),
    ]);
    [recentMovies, recentShows] = await Promise.all([
      prisma.movie.findMany({
        orderBy: { updatedAt: "desc" },
        take: 5,
        select: { id: true, title: true, published: true, updatedAt: true },
      }),
      prisma.tVShow.findMany({
        orderBy: { updatedAt: "desc" },
        take: 5,
        select: { id: true, title: true, published: true, updatedAt: true },
      }),
    ]);

    stats = [
      ["Movies", movies],
      ["TV shows", tvShows],
      ["Episodes", episodes],
      ["Published", publishedMovies + publishedShows + publishedEpisodes],
      ["Drafts", movies + tvShows + episodes - publishedMovies - publishedShows - publishedEpisodes],
      ["Processing uploads", pendingUploads],
      ["Failed uploads", failedUploads],
    ];
  } catch {
    databaseUnavailable = true;
  }

  if (databaseUnavailable) {
    return (
      <section className="rounded-2xl border border-amber-200/15 bg-amber-200/[.06] p-6">
        <h2 className="text-xl font-semibold">Catalog connection unavailable</h2>
        <p className="mt-2 text-sm leading-6 text-white/60">
          Dashboard statistics need the existing database connection. No sample
          counts are displayed.
        </p>
      </section>
    );
  }

  const recent = [
    ...recentMovies.map((item) => ({ ...item, kind: "Movie" })),
    ...recentShows.map((item) => ({ ...item, kind: "TV show" })),
  ]
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
    .slice(0, 8);

  return (
    <>
      <section className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
        {stats.map(([title, value]) => (
          <div
            key={title}
            className="rounded-2xl border border-white/[.08] bg-white/[.025] p-5"
          >
            <p className="text-xs font-medium text-white/45">{title}</p>
            <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
          </div>
        ))}
      </section>

      <section className="rounded-2xl border border-white/[.08] bg-white/[.025] p-5 sm:p-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Recently updated</h2>
            <p className="mt-1 text-sm text-white/45">Latest catalog changes</p>
          </div>
          <Link href="/admin/movies" className="text-sm font-semibold text-white/55 hover:text-white">
            View catalog <span aria-hidden="true">→</span>
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="mt-6 text-sm text-white/50">No content records exist yet.</p>
        ) : (
          <div className="mt-5 divide-y divide-white/[.07]">
            {recent.map((item) => (
              <Link
                key={`${item.kind}-${item.id}`}
                href={item.kind === "Movie" ? `/admin/movies/${item.id}` : `/admin/tv/${item.id}`}
                className="flex items-center justify-between gap-4 py-4 text-sm transition hover:text-white"
              >
                <span className="min-w-0">
                  <span className="truncate font-semibold">{item.title}</span>
                  <span className="ml-2 text-white/40">{item.kind}</span>
                </span>
                <span className={item.published ? "shrink-0 text-emerald-300/80" : "shrink-0 text-amber-200/80"}>
                  {item.published ? "Published" : "Draft"}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

function DashboardLink({
  href,
  title,
  description,
}: {
  href: string;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-white/[.08] bg-white/[.025] p-5 transition hover:border-red-400/30 hover:bg-white/[.045]"
    >
      <p className="flex items-center justify-between text-base font-semibold">
        {title}
        <span className="text-white/35 transition group-hover:translate-x-1 group-hover:text-red-300" aria-hidden="true">→</span>
      </p>
      <p className="mt-2 text-sm leading-5 text-white/45">{description}</p>
    </Link>
  );
}
