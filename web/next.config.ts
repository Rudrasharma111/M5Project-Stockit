import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

const nextConfig: NextConfig = {
  /* config options here */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    const scriptSrc = isDev
      ? "script-src 'self' 'unsafe-inline' 'unsafe-eval' https:;"
      : "script-src 'self' 'unsafe-inline' https://accounts.google.com https://www.googletagmanager.com https://maps.googleapis.com;";

    const csp = [
      "default-src 'self'",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: https:",
      scriptSrc.replace(/;$/, ""),
      "style-src 'self' 'unsafe-inline' https:",
      "connect-src 'self' http://localhost:8000 http://localhost:4000 http://127.0.0.1:8000 http://127.0.0.1:4000 https:",
      "frame-src 'self' https://accounts.google.com",
      "frame-ancestors 'none'",
    ].join("; ") + ";";

    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Content-Security-Policy", value: csp },
        ],
      },
    ];
  },
};

export default nextConfig;