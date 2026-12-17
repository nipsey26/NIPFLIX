import Link from "next/link";

export default async function AdminDashboard() {
  return (
    <main className="space-y-8">
      <section className="rounded-3xl border border-white/10 bg-neutral-950 p-6 md:p-10">
        <p className="text-sm font-black uppercase tracking-[0.35em] text-red-500">
          NIPFLIX Studio
        </p>
        <h1 className="mt-3 text-4xl font-black md:text-6xl">Content Control</h1>
        <p className="mt-3 max-w-2xl text-gray-400">
          Manage licensed movies, television, publishing, and provider media.
        </p>
      </section>

      <AdminDashboardData />

      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <DashboardLink href="/admin/movies" title="Movies" description="Create, edit, publish" />
        <DashboardLink href="/admin/tv" title="TV Shows" description="Shows, seasons, episodes" />
        <DashboardLink href="/admin/videos" title="Media Library" description="Uploads and processing" />
        <DashboardLink href="/admin/users" title="Users" description="Accounts and profiles" />
      </section>
    </main>
  );
}

async function AdminDashboardData() {
  const { getCurrentUser } = await import("@/app/lib/auth");
  const { prisma } = await import("@/app/lib/prisma");
  const user = await getCurrentUser();

  if (!user || user.role !== "ADMIN") return null;

  let movies = 0;
  let tvShows = 0;
  let episodes = 0;
  let publishedMovies = 0;
  let publishedShows = 0;
  let publishedEpisodes = 0;
  let pendingUploads = 0;
  let failedUploads = 0;
  let recentMovies: Array<{id:string;title:string;published:boolean;updatedAt:Date}> = [];
  let recentShows: Array<{id:string;title:string;published:boolean;updatedAt:Date}> = [];
  let databaseUnavailable = false;

  try {
    [movies, tvShows, episodes, publishedMovies, publishedShows, publishedEpisodes, pendingUploads, failedUploads, recentMovies, recentShows] =
      await Promise.all([
      prisma.movie.count(),
      prisma.tVShow.count(),
      prisma.episode.count(),
      prisma.movie.count({ where: { published: true } }),
      prisma.tVShow.count({ where: { published: true } }),
      prisma.episode.count({ where: { published: true } }),
      prisma.mediaUpload.count({ where: { status: { in: ["PENDING", "PROCESSING"] } } }),
      prisma.mediaUpload.count({ where: { status: "FAILED" } }),
      prisma.movie.findMany({ orderBy: { updatedAt: "desc" }, take: 5, select: { id: true, title: true, published: true, updatedAt: true } }),
      prisma.tVShow.findMany({ orderBy: { updatedAt: "desc" }, take: 5, select: { id: true, title: true, published: true, updatedAt: true } }),
      ]);
  } catch {
    databaseUnavailable = true;
  }

  if (databaseUnavailable) {
    return (
      <section className="rounded-3xl border border-yellow-500/30 bg-yellow-500/10 p-6">
        <h2 className="text-2xl font-black">Database unavailable</h2>
        <p className="mt-2 text-gray-300">
          Real dashboard statistics are unavailable until the existing database connection is configured.
        </p>
      </section>
    );
  }

  const drafts = movies - publishedMovies + tvShows - publishedShows + episodes - publishedEpisodes;
  const published = publishedMovies + publishedShows + publishedEpisodes;

  const stats = [
    ["Movies", movies],
    ["TV Shows", tvShows],
    ["Episodes", episodes],
    ["Published", published],
    ["Drafts", drafts],
    ["Pending uploads", pendingUploads],
    ["Failed uploads", failedUploads],
  ] as const;

  const recent = [
    ...recentMovies.map((item) => ({ ...item, kind: "Movie" })),
    ...recentShows.map((item) => ({ ...item, kind: "TV Show" })),
  ].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()).slice(0, 8);

  return (
    <>
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map(([title, value]) => (
          <div key={title} className="rounded-2xl border border-white/10 bg-neutral-950 p-5">
            <p className="text-xs text-gray-400">{title}</p>
            <p className="mt-2 text-3xl font-black">{value}</p>
          </div>
        ))}
      </section>

      <section className="rounded-3xl border border-white/10 bg-neutral-950 p-6">
        <h2 className="text-2xl font-black">Recently updated</h2>
        {recent.length === 0 ? (
          <p className="mt-5 text-gray-400">No content exists yet.</p>
        ) : (
          <div className="mt-5 divide-y divide-white/10">
            {recent.map((item) => (
              <Link
                key={`${item.kind}-${item.id}`}
                href={item.kind === "Movie" ? `/admin/movies/${item.id}` : `/admin/tv/${item.id}`}
                className="flex items-center justify-between py-4 text-sm"
              >
                <span>
                  <span className="font-bold">{item.title}</span>
                  <span className="ml-2 text-gray-500">{item.kind}</span>
                </span>
                <span className={item.published ? "text-green-400" : "text-yellow-400"}>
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
    <Link href={href} className="rounded-2xl border border-white/10 bg-neutral-950 p-5 hover:border-red-600">
      <p className="text-lg font-black">{title}</p>
      <p className="mt-1 text-sm text-gray-400">{description}</p>
    </Link>
  );
}
