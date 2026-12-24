/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // ship only the parts of the component library that the site uses, not all of it
    optimizePackageImports: ['radix-ui'],
  },
};

export default nextConfig;
