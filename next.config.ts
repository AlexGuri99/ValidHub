import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === 'production';

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  // Forces the subdomain to fetch JS/CSS from the main domain
  assetPrefix: isProd ? 'https://validhub.net' : undefined,
};

export default nextConfig;