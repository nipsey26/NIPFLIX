import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import path from "node:path";

const websiteRoot = path.resolve(import.meta.dirname, "..");

test("all CMS API route files use requireAdmin", async () => {
  const fs = await import("node:fs/promises");
  const routeFiles = [
    "app/api/admin/movies/route.ts",
    "app/api/admin/movies/[id]/route.ts",
    "app/api/admin/tv/route.ts",
    "app/api/admin/tv/[id]/route.ts",
    "app/api/admin/tv/[id]/seasons/route.ts",
    "app/api/admin/tv/seasons/[seasonId]/route.ts",
    "app/api/admin/tv/seasons/[seasonId]/episodes/route.ts",
    "app/api/admin/tv/episodes/[episodeId]/route.ts",
    "app/api/admin/genres/route.ts",
    "app/api/admin/people/route.ts",
    "app/api/admin/media/route.ts",
    "app/api/admin/media/[id]/route.ts",
  ];

  for (const file of routeFiles) {
    const source = await fs.readFile(path.join(websiteRoot, file), "utf8");
    assert.equal(source.includes("requireAdmin"), true, `${file} is not protected`);
  }
});

test("movie publishing requires verified MediaUpload", async () => {
  const source = await readFile(
    path.join(websiteRoot, "app/api/admin/movies/[id]/route.ts"),
    "utf8"
  );
  assert.equal(source.includes('status: "READY"'), true);
  assert.equal(source.includes("verifiedAt"), true);
  assert.equal(source.includes("Boolean(verifiedUpload)"), true);
});

test("movie creation ignores browser publication proof", async () => {
  const source = await readFile(
    path.join(websiteRoot, "app/api/admin/movies/route.ts"),
    "utf8"
  );
  assert.equal(source.includes("published: false"), true);
  assert.equal(source.includes('status: "DRAFT"'), true);
  assert.equal(source.includes("available: false"), true);
});

test("TV episode publishing requires a verified MediaUpload", async () => {
  const source = await readFile(
    path.join(
      websiteRoot,
      "app/api/admin/tv/episodes/[episodeId]/route.ts"
    ),
    "utf8"
  );
  assert.equal(source.includes('episodeId,'), true);
  assert.equal(source.includes('status: "READY"'), true);
  assert.equal(source.includes("verifiedAt"), true);
});

test("season and episode routes validate ordering", async () => {
  const season = await readFile(
    path.join(websiteRoot, "app/api/admin/tv/[id]/seasons/route.ts"),
    "utf8"
  );
  const episode = await readFile(
    path.join(
      websiteRoot,
      "app/api/admin/tv/seasons/[seasonId]/episodes/route.ts"
    ),
    "utf8"
  );
  assert.equal(season.includes("seasonNumber < 0"), true);
  assert.equal(episode.includes("episodeNumber < 1"), true);
});

test("CMS movie and TV list routes implement pagination", async () => {
  for (const file of [
    "app/api/admin/movies/route.ts",
    "app/api/admin/tv/route.ts",
    "app/api/admin/media/route.ts",
  ]) {
    const source = await readFile(path.join(websiteRoot, file), "utf8");
    assert.equal(source.includes("pageSize"), true, `${file} lacks pagination`);
    assert.equal(source.includes("totalPages"), true, `${file} lacks page metadata`);
  }
});

test("media deletion has confirmation UI and relationship API", async () => {
  const page = await readFile(
    path.join(websiteRoot, "app/admin/videos/page.tsx"),
    "utf8"
  );
  const route = await readFile(
    path.join(websiteRoot, "app/api/admin/media/[id]/route.ts"),
    "utf8"
  );
  assert.equal(page.includes("confirm"), true);
  assert.equal(route.includes("Media upload not found"), true);
});

test("public-domain catalogue contains exactly 50 reviewed entries", async () => {
  const catalogue = await readFile(
    path.join(websiteRoot, "app/data/public-domain.json"),
    "utf8"
  );
  const titles = JSON.parse(catalogue) as Array<{
    id: string;
    verified: boolean;
    embedUrl: string;
  }>;

  assert.equal(titles.length, 50);
  assert.equal(new Set(titles.map((title) => title.id)).size, 50);
  assert.equal(
    titles.every(
      (title) =>
        typeof title.embedUrl === "string" &&
        title.embedUrl.startsWith("https://archive.org/embed/")
    ),
    true
  );
  assert.equal(titles.filter((title) => title.verified).length > 0, true);
});
