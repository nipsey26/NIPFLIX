import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
        ],
      },
    ];
  },

  images: {

    remotePatterns: [

      {
        protocol: "https",
        hostname: "upload.wikimedia.org",
      },

      {
        protocol: "https",
        hostname: "image.tmdb.org",
      },

      {
        protocol: "https",
        hostname: "peach.blender.org",
      },
      {
        protocol: "https",
        hostname: "archive.org",
      },

    ],

  },

};

export default nextConfig;