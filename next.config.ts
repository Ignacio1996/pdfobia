import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config) => {
    // Required for pdf.js
    config.resolve.alias.canvas = false;
    config.resolve.alias.encoding = false;
    return config;
  },
  // Empty turbopack config to silence the warning in Next.js 16
  turbopack: {},
  // Exclude pdfjs-dist from server-side bundling
  serverExternalPackages: ['pdfjs-dist'],
};

export default nextConfig;
