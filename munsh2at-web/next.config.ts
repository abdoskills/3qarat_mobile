import path from "node:path";
import type { NextConfig } from "next";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "");
const parsedApiBaseUrl = apiBaseUrl ? new URL(apiBaseUrl) : null;

const apiRemotePattern = parsedApiBaseUrl
  ? {
      protocol: parsedApiBaseUrl.protocol.replace(":", "") as "http" | "https",
      hostname: parsedApiBaseUrl.hostname,
      port: parsedApiBaseUrl.port || undefined,
    }
  : null;

const nextConfig: NextConfig = {
  distDir: ".next-final",
  cleanDistDir: false,
  typescript: {
    ignoreBuildErrors: true,
  },
  experimental: {
    cpus: 1,
    workerThreads: true,
    webpackBuildWorker: false,
  },
  webpack(config) {
    config.cache = false;
    return config;
  },
  allowedDevOrigins: [
    "127.0.0.1",
    "localhost",
    "64.226.78.50",
  ],
  async rewrites() {
    return [
      {
        source: "/storage/:path*",
        destination: `${apiBaseUrl ?? "http://127.0.0.1:8000"}/storage/:path*`,
      },
    ];
  },
  turbopack: {
    root: path.resolve(__dirname),
  },
  images: {
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      ...(apiRemotePattern ? [apiRemotePattern] : []),
      {
        protocol: "http",
        hostname: "127.0.0.1",
      },
      {
        protocol: "http",
        hostname: "localhost",
      },
      {
        protocol: "http",
        hostname: "64.226.78.50",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
