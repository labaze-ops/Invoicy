/** @type {import('next').NextConfig} */

const nextConfig = {
  'output': 'standalone',
  'env': {
    'API_URL': process.env.API_URL || '/api',
    'URL_ADMIN': process.env.URL_ADMIN || 'http://localhost:8000/admin',
  },
  async rewrites() {
    const backendApiOrigin = process.env.BACKEND_API_ORIGIN || 'http://localhost:8000';

    return [
      {
        source: '/api/:path*',
        destination: `${backendApiOrigin}/api/:path*`,
      },
    ];
  },
};


export default nextConfig;
