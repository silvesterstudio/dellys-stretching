const impulsOrigin = "https://impulssport.md";
const handoffOrigin = process.env.DELLYS_HANDOFF_IMPULS_ORIGIN ?? impulsOrigin;
const authorizeHandoff = "/api/auth/dellys/authorize";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    typedRoutes: false,
  },
  async rewrites() {
    // Use the Impuls app for both the class pages and their supporting assets.
    const sharedRoutes = [
      "/classes",
      "/classes/:path+",
      "/admin",
      "/admin/check-in",
      "/cont",
      "/check-in",
      "/login",
      "/auth/callback",
      "/auth/confirm",
      "/reset-password",
      "/api/auth/setup",
      "/api/me",
      "/api/dashboard",
      "/_next/image",
      "/class-media/:path*",
      "/impulsnewlogo.png",
      "/tab-logo.png",
      "/qr-scanner-worker.min.js",
    ];
    const existingKioskRoutes = ["/api/kiosk/version", "/api/kiosk/device", "/api/scan"];

    return {
      beforeFiles: [
        { source: authorizeHandoff, destination: new URL(authorizeHandoff, handoffOrigin).href },
        ...sharedRoutes.map((source) => ({ source, destination: impulsOrigin + source })),
        ...existingKioskRoutes.map((source) => ({ source, destination: `${impulsOrigin}/classes${source}` })),
      ],
      // Local notice assets are served first. Shared class pages still get
      // their versioned Next.js bundles from Impuls.
      fallback: [{ source: "/_next/static/:path*", destination: `${impulsOrigin}/_next/static/:path*` }],
    };
  },
};

export default nextConfig;
