import type { NextConfig } from "next";

// The invite code, escaped for use inside a rewrite `source` pattern.
const inviteCode = process.env.CLINICIAN_INVITE_CODE ?? "";
const inviteCodePattern = inviteCode.replace(/[(){}[\]|\\^.:*+\-?$]/g, "\\$&");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    serverActions: {
      // Clinician applications carry a CV and licence (max 2 MB each).
      bodySizeLimit: "5mb",
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/join/:code*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          // Keep the invite code out of the Referer header sent to other sites.
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
    ];
  },
  async rewrites() {
    return {
      // Invite-only clinician page: /join/<anything but CLINICIAN_INVITE_CODE> is sent to a
      // path with no page, so it is a real 404 before any HTML is streamed. (The page checks
      // the code too.) Uses the code as it was at build time: redeploy after changing it.
      beforeFiles: [
        {
          source: inviteCode ? `/join/:code((?!${inviteCodePattern}$).*)` : "/join/:code(.*)",
          destination: "/_gone",
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
