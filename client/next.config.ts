import type { NextConfig } from 'next';

// Proxy API calls through this origin instead of hitting the backend domain
// directly. Two different *.vercel.app subdomains are cross-site, which makes
// the refresh-token cookie a third-party cookie that Safari and Brave block
// outright. Same-origin keeps it first-party and removes CORS from the picture.
const BACKEND_URL = (process.env.BACKEND_URL || 'http://localhost:5000').replace(/\/$/, '');

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${BACKEND_URL}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
