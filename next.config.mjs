/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  cacheComponents: true,
  // BullMQ/ioredis dipakai di server sebagai paket Node biasa, jangan di-bundle.
  serverExternalPackages: ["bullmq", "ioredis"],
  partialPrefetching: true,
  // Sertakan Prisma Client hasil generate (termasuk query engine) ke bundle serverless Vercel.
  outputFileTracingIncludes: {
    "/**": ["./src/generated/prisma/**/*"],
  },
  // Service worker tidak boleh di-cache lama agar pembaruan sw.js langsung dipakai browser.
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;