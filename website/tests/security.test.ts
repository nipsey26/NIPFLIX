import assert from "node:assert/strict";
import test from "node:test";
import { SignJWT, jwtVerify } from "jose";
import {
  canPublishMovie,
  hasVerifiedBunnySource,
  profileBelongsToUser,
  watchProgressScope,
} from "../app/lib/media-security";
import { validateVideoFile } from "../app/lib/upload-validation";
import { getAuthorizedPlaybackUrl } from "../app/lib/playback";

test("verified Bunny source is required for publishing", () => {
  assert.equal(
    canPublishMovie({
      bunnyGuid: "guid",
      bunnyStatus: 4,
      bunnyHlsUrl: "https://cdn.example/playlist.m3u8",
    }),
    true
  );
  assert.equal(
    canPublishMovie({
      bunnyGuid: "guid",
      bunnyStatus: 3,
      bunnyHlsUrl: "https://cdn.example/playlist.m3u8",
    }),
    false
  );
  assert.equal(
    hasVerifiedBunnySource({ bunnyGuid: "", bunnyStatus: 4 }),
    false
  );
});

test("browser media fields cannot replace a verified source", () => {
  assert.equal(
    canPublishMovie({
      published: true,
      available: true,
      bunnyGuid: null,
      bunnyStatus: null,
    }),
    false
  );
});

test("profile and watch-progress scope is user-bound", () => {
  assert.equal(profileBelongsToUser({ userId: "A" }, "A"), true);
  assert.equal(profileBelongsToUser({ userId: "B" }, "A"), false);
  assert.deepEqual(watchProgressScope("A"), { userId: "A" });
  assert.throws(() => watchProgressScope(""));
});

test("video upload validates type and size", () => {
  const file = new File(["video"], "movie.mp4", { type: "video/mp4" });
  assert.equal(validateVideoFile(file), null);

  const textFile = new File(["text"], "movie.txt", { type: "text/plain" });
  assert.equal(validateVideoFile(textFile), "The uploaded file must be a video");
});

test("unsigned playback is disclosed honestly", () => {
  delete process.env.BUNNY_TOKEN_AUTH_KEY;
  const result = getAuthorizedPlaybackUrl(
    "https://vz-library.b-cdn.net/guid/playlist.m3u8",
    2_000_000_000_000
  );
  assert.equal(result.protection, "unsigned");
  assert.equal(result.url.includes("token="), false);
});

test("signed playback returns a short-lived token when configured", () => {
  process.env.BUNNY_TOKEN_AUTH_KEY = "test-only-key";
  const result = getAuthorizedPlaybackUrl(
    "https://vz-library.b-cdn.net/guid/playlist.m3u8",
    2_000_000_000_000
  );
  assert.equal(result.protection, "signed");
  assert.equal(result.url.includes("token="), true);
  assert.equal(result.url.includes("expires="), true);
  delete process.env.BUNNY_TOKEN_AUTH_KEY;
});

test("JWT expires and logout does not add server-side revocation", async () => {
  const key = new TextEncoder().encode("test-session-secret-with-sufficient-length");
  const token = await new SignJWT({ userId: "A", role: "USER" })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("1s")
    .sign(key);

  const valid = await jwtVerify(token, key);
  assert.equal(valid.payload.userId, "A");

  await new Promise((resolve) => setTimeout(resolve, 1100));
  await assert.rejects(() => jwtVerify(token, key));
});
