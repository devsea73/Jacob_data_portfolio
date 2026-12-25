/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // ship only the parts of the component library that the site uses, not all of it
    optimizePackageImports: ['radix-ui'],
  },
  // the résumé had a page of its own once: links to it lead here
  redirects: () => [{ source: '/resume', destination: '/', permanent: false }],
};

export default nextConfig;
