/** @type {import('next').NextConfig} */
const nextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
  images: { formats: ["image/avif", "image/webp"] },
  // The scene's art keeps its file names when it changes, so it is cached for a day, not forever.
  headers: async () => [
    {
      source: "/:dir(plates|fonts)/:file*",
      headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
    },
  ],
};

export default nextConfig;
