import { cookies } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { getCurrentUser } from "@/app/lib/auth";
import { prisma } from "@/app/lib/prisma";
import { resolveOwnedProfile } from "@/app/lib/profile-security";
import RemoveFromList from "@/app/components/RemoveFromList";

export default async function MyListPage() {
  let user;
  try {
    user = await getCurrentUser();
  } catch {
    return (
      <main className="-mt-24 flex min-h-screen items-center justify-center bg-[#080808] px-6 text-center text-white">
        <div className="max-w-md">
          <h1 className="text-3xl font-semibold">My List unavailable</h1>
          <p className="mt-3 text-sm leading-6 text-white/55">
            Your saved titles need the existing account database connection.
          </p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="-mt-24 flex min-h-screen items-center justify-center bg-[#080808] px-6 text-center text-white">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.28em] text-red-400">
            NIPFLIX
          </p>
          <h1 className="mt-4 text-4xl font-semibold">Your list</h1>
          <p className="mt-3 text-white/55">Sign in to save titles for later.</p>
          <Link
            href="/login"
            className="mt-7 inline-flex min-h-11 items-center rounded-full bg-white px-6 font-bold text-black"
          >
            Sign in
          </Link>
        </div>
      </main>
    );
  }

  let savedTitles: Awaited<ReturnType<typeof prisma.myList.findMany>> = [];
  let databaseUnavailable = false;
  try {
    const cookieStore = await cookies();
    const requestedProfileId = cookieStore.get("active-profile")?.value ?? null;
    const profile =
      requestedProfileId === null
        ? null
        : await resolveOwnedProfile(user.id, requestedProfileId);
    const profileId = profile?.id ?? null;

    savedTitles = await prisma.myList.findMany({
      where: { userId: user.id, profileId },
      orderBy: { createdAt: "desc" },
    });
  } catch {
    databaseUnavailable = true;
  }

  return (
    <main className="-mt-24 min-h-screen bg-[#080808] px-5 pb-20 pt-28 text-white md:px-10">
      <section className="mx-auto max-w-[1500px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.28em] text-red-400">
              Your library
            </p>
            <h1 className="mt-3 text-4xl font-semibold tracking-[-.04em] md:text-6xl">
              My List
            </h1>
          </div>
          <Link href="/search" className="text-sm font-semibold text-white/55 transition hover:text-white">
            Browse titles <span aria-hidden="true">→</span>
          </Link>
        </div>

        {databaseUnavailable ? (
          <p className="mt-8 rounded-2xl border border-amber-200/15 bg-amber-200/[.06] p-5 text-sm text-amber-100/85">
            Saved titles could not be loaded from the existing database.
          </p>
        ) : savedTitles.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-white/[.08] bg-white/[.025] px-6 py-14 text-center">
            <h2 className="text-xl font-semibold">Your list is empty</h2>
            <p className="mt-2 text-sm text-white/50">
              Add movies or series to keep them close.
            </p>
            <Link
              href="/search"
              className="mt-6 inline-flex min-h-10 items-center rounded-full border border-white/20 px-5 text-sm font-semibold hover:bg-white/10"
            >
              Explore the library
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {savedTitles.map((item) => {
              const isTv = item.mediaType.toLowerCase() === "tv";
              const poster = item.posterPath
                ? item.posterPath.startsWith("http")
                  ? item.posterPath
                  : `https://image.tmdb.org/t/p/w500${item.posterPath}`
                : null;

              return (
                <article key={item.id} className="min-w-0">
                  <Link
                    href={isTv ? `/tv/${item.mediaId}` : `/movie/${item.mediaId}`}
                    className="group block"
                  >
                    <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-[#171719] ring-1 ring-white/10 transition group-hover:-translate-y-1 group-hover:ring-white/25">
                      {poster ? (
                        <Image
                          src={poster}
                          alt={item.title}
                          fill
                          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 16vw"
                          className="object-cover transition duration-500 group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className="grid h-full place-items-center px-4 text-center text-sm text-white/35">
                          Artwork unavailable
                        </div>
                      )}
                    </div>
                    <h2 className="mt-3 truncate text-sm font-semibold text-white/90 group-hover:text-white">
                      {item.title}
                    </h2>
                  </Link>
                  <div className="mt-2">
                    <RemoveFromList
                      mediaId={item.mediaId}
                      mediaType={item.mediaType}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
