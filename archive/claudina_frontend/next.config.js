/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://web:8000/api/:path*',
      },
    ];
  },
  // Configuración para desarrollo
  experimental: {
    serverComponentsExternalPackages: [],
  },
  // Configuración para reducir errores de hidratación
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
      };
    }
    return config;
  },
  // Configuración para desarrollo
  swcMinify: false,
  // Configuración para reducir errores de chunks
  onDemandEntries: {
    maxInactiveAge: 25 * 1000,
    pagesBufferLength: 2,
  },
};

module.exports = nextConfig; 