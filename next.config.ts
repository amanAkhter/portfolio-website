import type { NextConfig } from "next";

function buildImageRemotePatterns(): NonNullable<
  NextConfig["images"]
>["remotePatterns"] {
  const patterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [
    {
      protocol: "https",
      hostname: "cdn-portfolio.amanakhter.dev",
    },
    {
      protocol: "https",
      hostname: "**.r2.dev",
    },
  ];

  const publicUrl = process.env.R2_PUBLIC_URL;
  if (publicUrl) {
    try {
      const { hostname } = new URL(publicUrl);
      if (hostname && hostname !== "cdn-portfolio.amanakhter.dev") {
        patterns.push({ protocol: "https", hostname });
      }
    } catch {
      // ignore invalid URL at config parse time
    }
  }

  return patterns;
}

const nextConfig: NextConfig = {
  images: {
    remotePatterns: buildImageRemotePatterns(),
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
      {
        // Chrome's default same-origin COOP blocks the Google sign-in
        // popup's own window.close() call after Firebase auth completes --
        // this is Firebase's own documented fix, not a security loosening
        // (still same-origin, just permits popups to talk back).
        source: "/admin/:path*",
        headers: [
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
