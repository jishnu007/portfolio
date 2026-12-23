const ONE_YEAR = 31536000;
const ONE_DAY = 86400;

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  productionBrowserSourceMaps: false,

  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    // Keep resized screenshots for a month instead of remaking them
    minimumCacheTTL: 30 * ONE_DAY,
  },

  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production"
        ? { exclude: ["error", "warn"] }
        : false,
  },

  experimental: {
    optimizePackageImports: ["react-icons"],
  },

  // Files in /public are not cached by default. Give a changed font a new name;
  // a changed portrait shows up within a day.
  async headers() {
    return [
      {
        source: "/fonts/:file*",
        headers: [
          {
            key: "Cache-Control",
            value: `public, max-age=${ONE_YEAR}, immutable`,
          },
        ],
      },
      {
        source: "/hero/:file*",
        headers: [
          {
            key: "Cache-Control",
            value: `public, max-age=${ONE_DAY}, stale-while-revalidate=${30 * ONE_DAY}`,
          },
        ],
      },
    ];
  },

  webpack(config) {
    config.module.rules.push({
      test: /\.svg$/,
      use: ["@svgr/webpack"],
    });
    return config;
  },
};

module.exports = nextConfig;
