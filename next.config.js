/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['fs', 'path', 'crypto'],
  },
};

module.exports = nextConfig;
