/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ['@speeko/core'],
  /**
   * The same-origin `/api/*` proxy lives in `middleware.ts`, not in
   * `rewrites()`. Middleware can forward the client IP and a shared secret to
   * the API, so rate limiting stays per caller behind the proxy; a rewrite
   * would expose only Vercel's egress address. With `API_PROXY_TARGET` unset
   * (local dev, CI e2e), the middleware is inert and the browser calls
   * `NEXT_PUBLIC_API_URL` directly.
   */
  async headers() {
    // Static brand/animation assets keep stable filenames across deploys, so
    // use a long but revalidatable cache rather than immutable. Course JSON
    // changes only when content is rebuilt; one hour fresh + SWR avoids
    // re-downloading bundles on every navigation.
    const staticCache = 'public, max-age=2592000, stale-while-revalidate=86400';
    const courseCache = 'public, max-age=3600, stale-while-revalidate=86400';
    return [
      { source: '/fonts/:path*', headers: [{ key: 'Cache-Control', value: staticCache }] },
      { source: '/mascot/:path*', headers: [{ key: 'Cache-Control', value: staticCache }] },
      { source: '/sounds/:path*', headers: [{ key: 'Cache-Control', value: staticCache }] },
      { source: '/brand/:path*', headers: [{ key: 'Cache-Control', value: staticCache }] },
      { source: '/courses/:path*', headers: [{ key: 'Cache-Control', value: courseCache }] },
    ];
  },
};

export default nextConfig;
