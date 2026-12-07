import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    inlineCss: true,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  async redirects() {
    return [
      // The landing page used to live at /web-design; it is the home page now.
      // Only this exact path moves: the town versions stay at /web-design/<town>.
      // Temporary (307) on purpose: the redesign may take the home page back,
      // and browsers keep a permanent redirect forever. /web-design is kept out
      // of Google either way, so a permanent one would gain nothing.
      {
        source: "/web-design",
        destination: "/",
        permanent: false,
      },
      // The home page's form is in its #quote section.
      {
        source: "/contact",
        destination: "/#quote",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
