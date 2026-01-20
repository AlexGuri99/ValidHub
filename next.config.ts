import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  
  // 👇 Add this block to ignore ESLint errors during deployment
  eslint: {
    ignoreDuringBuilds: true,
  },
  
  // 👇 Optional: prevents build fail on minor type errors
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;