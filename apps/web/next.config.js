/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    domains: [
      "images-ext-1.discordapp.net",
      "www.Mastra IA.dev",
      "cdn.discordapp.com",
    ],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images-ext-1.discordapp.net",
      },
      {
        protocol: "https",
        hostname: "www.Mastra IA.dev",
      },
      {
        protocol: "https",
        hostname: "cdn.discordapp.com",
      },
    ],
    ...(process.env.NODE_ENV === "development" && {
      unoptimized: false,
    }),
  },
};

module.exports = nextConfig;
