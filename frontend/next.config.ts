import path from "path";
import type { NextConfig } from "next";

/**
 * Proxies `/api/backend/*` to the Spring Boot server so the browser makes
 * same-origin requests and avoids CORS errors without modifying the backend's
 * SecurityConfig.
 */
const BACKEND_API_URL = (
  process.env.BACKEND_API_URL ?? "http://localhost:8080"
).replace(/\/$/, "");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: path.join(__dirname),
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source: "/api/backend/:path*",
        destination: `${BACKEND_API_URL}/:path*`,
      },
    ];
  },
};

export default nextConfig;
