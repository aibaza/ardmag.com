const checkEnvVariables = require("./check-env-variables")

checkEnvVariables()

/**
 * Medusa Cloud-related environment variables
 */
const S3_HOSTNAME = process.env.MEDUSA_CLOUD_S3_HOSTNAME
const S3_PATHNAME = process.env.MEDUSA_CLOUD_S3_PATHNAME

// R2 CDN si Railway backend
const R2_HOSTNAME = process.env.NEXT_PUBLIC_R2_HOSTNAME || "media.ardmag.ro"
const RAILWAY_HOSTNAME = process.env.NEXT_PUBLIC_BACKEND_HOSTNAME || "api.ardmag.ro"

/**
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // Build-ul de productie pregenereaza ~780 de pagini din backend-ul Medusa de productie.
    // Implicit (3 workeri x 8 pagini) il satura ~12 minute: cererile magazinului live, inclusiv
    // adaugarea in cos, ajungeau la 15-20 s. Doua pagini o data tin backend-ul liber pentru clienti.
    cpus: 1,
    staticGenerationMaxConcurrency: 2,
    staleTimes: {
      dynamic: 30,
      static: 180,
    },
  },
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 640, 828, 1080, 1200, 1920],
    imageSizes: [64, 96, 128, 256, 384],
    minimumCacheTTL: 31536000,
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
      },
      {
        protocol: "https",
        hostname: "medusa-public-images.s3.eu-west-1.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "medusa-server-testing.s3.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "medusa-server-testing.s3.us-east-1.amazonaws.com",
      },
      ...(S3_HOSTNAME && S3_PATHNAME
        ? [
            {
              protocol: "https",
              hostname: S3_HOSTNAME,
              pathname: S3_PATHNAME,
            },
          ]
        : []),
      {
        protocol: "https",
        hostname: R2_HOSTNAME,
      },
      {
        // Domeniul custom sub care sunt servite imaginile de produs (R2)
        protocol: "https",
        hostname: "media.ardmag.ro",
      },
      {
        protocol: "https",
        hostname: RAILWAY_HOSTNAME,
      },
    ],
  },
}

nextConfig.headers = async () => [
  // Imagini optimizate prin Next.js Image Optimizer
  {
    source: "/_next/image(.*)",
    headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
  },
  // Assets statice (JS, CSS, fonturi, imagini publice)
  {
    source: "/:path*\\.(svg|jpg|jpeg|png|webp|avif|ico|woff|woff2|js|css)",
    headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
  },
  // Pagini catalog - cache la edge cu SWR (invalidate manual via /api/revalidate)
  {
    source: "/produse",
    headers: [{ key: "Cache-Control", value: "public, s-maxage=300, stale-while-revalidate=900" }],
  },
  {
    source: "/promotii",
    headers: [{ key: "Cache-Control", value: "public, s-maxage=300, stale-while-revalidate=900" }],
  },
  {
    source: "/categories/:path*",
    headers: [{ key: "Cache-Control", value: "public, s-maxage=300, stale-while-revalidate=900" }],
  },
  {
    source: "/products/:handle*",
    headers: [{ key: "Cache-Control", value: "public, s-maxage=300, stale-while-revalidate=900" }],
  },
  {
    source: "/(.*)",
    headers: [{ key: "X-DNS-Prefetch-Control", value: "on" }],
  },
]

module.exports = nextConfig
