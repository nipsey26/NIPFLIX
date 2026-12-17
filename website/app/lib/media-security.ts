type MediaSource = {
  bunnyGuid?: string | null;
  bunnyStatus?: number | null;
  bunnyHlsUrl?: string | null;
  bunnyMp4Url?: string | null;
  available?: boolean;
  published?: boolean;
  videoUrl?: string | null;
};

export function hasVerifiedBunnySource(movie: MediaSource): boolean {
  return (
    typeof movie.bunnyGuid === "string" &&
    movie.bunnyGuid.length > 0 &&
    movie.bunnyStatus === 4 &&
    typeof movie.bunnyHlsUrl === "string" &&
    movie.bunnyHlsUrl.length > 0
  );
}

export function canPublishMovie(movie: MediaSource): boolean {
  return hasVerifiedBunnySource(movie);
}

export function profileBelongsToUser(
  profile: { userId: string },
  userId: string
): boolean {
  return Boolean(profile.userId && userId && profile.userId === userId);
}

export function watchProgressScope(userId: string) {
  if (!userId) throw new Error("Authenticated user required");
  return { userId };
}
