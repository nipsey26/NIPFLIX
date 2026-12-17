import { createHash } from "node:crypto";

export function getAuthorizedPlaybackUrl(
  hlsUrl: string,
  expiresAt = Date.now() + 15 * 60 * 1000
) {
  const tokenKey = process.env.BUNNY_TOKEN_AUTH_KEY;
  if (!tokenKey) {
    return {
      url: hlsUrl,
      expiresAt,
      protection: "unsigned" as const,
    };
  }

  try {
    const url = new URL(hlsUrl);
    const expires = Math.floor(expiresAt / 1000);
    const token = createHash("md5")
      .update(`${tokenKey}${url.pathname}${expires}`)
      .digest("hex");

    url.searchParams.set("token", token);
    url.searchParams.set("expires", String(expires));

    return {
      url: url.toString(),
      expiresAt,
      protection: "signed" as const,
    };
  } catch {
    return {
      url: hlsUrl,
      expiresAt,
      protection: "unsigned" as const,
    };
  }
}
