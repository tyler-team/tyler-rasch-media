import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(__dirname),
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.ytimg.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'img.youtube.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
        port: '',
        pathname: '/**',
      },
      { protocol: 'https', hostname: 'upload.wikimedia.org', port: '', pathname: '/**' },
      { protocol: 'https', hostname: 'www.dongsuh.co.kr', port: '', pathname: '/**' },
      { protocol: 'https', hostname: 'noogifurniture.com', port: '', pathname: '/**' },
      { protocol: 'https', hostname: '8apm.co.kr', port: '', pathname: '/**' },
      { protocol: 'https', hostname: 'breezm.com', port: '', pathname: '/**' },
      { protocol: 'https', hostname: 'logos-world.net', port: '', pathname: '/**' },
    ],
  },
  async redirects() {
    return [
      {
        source: '/pres',
        destination: '/ko/press',
        permanent: true,
      },
      {
        source: '/ssmeprogram',
        destination: '/',
        permanent: false,
      },
      {
        source: '/sme-startup-program',
        destination: '/',
        permanent: false,
      },
      {
        source: '/ko/press/press-release-261103',
        destination: '/ko/press/1bws-sammy-rashad-middle-east-capital-exodus-261026',
        permanent: true,
      },
      {
        source: '/en/press/why-the-uae-injected-35-billion-dollars-into-egyptian-land',
        destination: '/en/press/1bws-sammy-rashad-middle-east-capital-exodus-261026-en',
        permanent: true,
      },
      // Redirect old /1BWS-6 path on tylerrasch.com to the standalone domain
      {
        source: '/live',
        has: [{ type: 'host', value: '(www\\.)?tylerrasch\\.com' }],
        destination: 'https://www.onebigworldshow.com/live',
        permanent: false,
      },
      {
        source: '/live/',
        has: [{ type: 'host', value: '(www\\.)?tylerrasch\\.com' }],
        destination: 'https://www.onebigworldshow.com/live',
        permanent: false,
      },
      {
        source: '/1BWS-6',
        has: [{ type: 'host', value: '(www\\.)?tylerrasch\\.com' }],
        destination: 'https://www.onebigworldshow.com/',
        permanent: false,
      },
      {
        source: '/1BWS-6/',
        has: [{ type: 'host', value: '(www\\.)?tylerrasch\\.com' }],
        destination: 'https://www.onebigworldshow.com/',
        permanent: false,
      },
      {
        source: '/1bws-6',
        has: [{ type: 'host', value: '(www\\.)?tylerrasch\\.com' }],
        destination: 'https://www.onebigworldshow.com/',
        permanent: false,
      },
      {
        source: '/1bws-6/',
        has: [{ type: 'host', value: '(www\\.)?tylerrasch\\.com' }],
        destination: 'https://www.onebigworldshow.com/',
        permanent: false,
      },
      // Canonicalize 1BWS_EP## motion graphics decks from tylerrasch.com to www.onebigworldshow.com
      ...['1BWS_EP', '1bws_EP', '1bWS_EP', '1bws_ep'].flatMap((prefix) => [
        {
          source: `/${prefix}:ep(\\d+)`,
          has: [{ type: 'host' as const, value: '(www\\.)?tylerrasch\\.com' }],
          destination: 'https://www.onebigworldshow.com/1BWS_EP:ep',
          permanent: false,
        },
        {
          source: `/${prefix}:ep(\\d+)/`,
          has: [{ type: 'host' as const, value: '(www\\.)?tylerrasch\\.com' }],
          destination: 'https://www.onebigworldshow.com/1BWS_EP:ep',
          permanent: false,
        },
      ]),
      // Keep onebigworldshow.com focused on 1BWS-6 (redirect tylerrasch.com corporate routes to /)
      {
        source: '/1BWS-6',
        has: [{ type: 'host', value: '(www\\.)?onebigworldshow\\.com' }],
        destination: '/',
        permanent: false,
      },
      {
        source: '/1BWS-6/',
        has: [{ type: 'host', value: '(www\\.)?onebigworldshow\\.com' }],
        destination: '/',
        permanent: false,
      },
      {
        source: '/1bws-6',
        has: [{ type: 'host', value: '(www\\.)?onebigworldshow\\.com' }],
        destination: '/',
        permanent: false,
      },
      {
        source: '/1bws-6/',
        has: [{ type: 'host', value: '(www\\.)?onebigworldshow\\.com' }],
        destination: '/',
        permanent: false,
      },
      {
        source: '/en',
        has: [{ type: 'host', value: '(www\\.)?onebigworldshow\\.com' }],
        destination: '/',
        permanent: false,
      },
      {
        source: '/en/:path((?!press(?:/|$)|dispatch(?:/|$)|media-kit(?:/|$)).*)',
        has: [{ type: 'host', value: '(www\\.)?onebigworldshow\\.com' }],
        destination: '/',
        permanent: false,
      },
      {
        source: '/ko/:path((?!press(?:/|$)|dispatch(?:/|$)).*)',
        has: [{ type: 'host', value: '(www\\.)?onebigworldshow\\.com' }],
        destination: '/',
        permanent: false,
      },
      {
        source: '/press',
        has: [{ type: 'host', value: '(www\\.)?onebigworldshow\\.com' }],
        destination: '/',
        permanent: false,
      },
      {
        source: '/blog',
        has: [{ type: 'host', value: '(www\\.)?onebigworldshow\\.com' }],
        destination: '/',
        permanent: false,
      },
      {
        source: '/blog/:path*',
        has: [{ type: 'host', value: '(www\\.)?onebigworldshow\\.com' }],
        destination: '/',
        permanent: false,
      },
      {
        source: '/careers',
        has: [{ type: 'host', value: '(www\\.)?onebigworldshow\\.com' }],
        destination: '/',
        permanent: false,
      },
      {
        source: '/policy',
        has: [{ type: 'host', value: '(www\\.)?onebigworldshow\\.com' }],
        destination: '/',
        permanent: false,
      },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: '/',
          has: [{ type: 'host', value: 'ops\\.onebigworldshow\\.com' }],
          destination: '/ops',
        },
        {
          source: '/',
          has: [{ type: 'host', value: '(www\\.)?onebigworldshow\\.com' }],
          destination: '/1BWS-6/index.html',
        },
        {
          source: '/ko/press',
          has: [{ type: 'host', value: '(www\\.)?onebigworldshow\\.com' }],
          destination: '/1BWS-6/index.html',
        },
        {
          source: '/en/press',
          has: [{ type: 'host', value: '(www\\.)?onebigworldshow\\.com' }],
          destination: '/1BWS-6/index.html',
        },
      ],
      afterFiles: [
        {
          source: '/1BWS',
          destination: '/1BWS/index.html',
        },
      {
        source: '/1BWS/',
        destination: '/1BWS/index.html',
      },
      {
        source: '/1bws',
        destination: '/1BWS/index.html',
      },
      {
        source: '/1bws/',
        destination: '/1BWS/index.html',
      },
      {
        source: '/1BWS-2',
        destination: '/1BWS-2/index.html',
      },
      {
        source: '/1BWS-2/',
        destination: '/1BWS-2/index.html',
      },
      {
        source: '/1bws-2',
        destination: '/1BWS-2/index.html',
      },
      {
        source: '/1bws-2/',
        destination: '/1BWS-2/index.html',
      },
      {
        source: '/1BWS-3',
        destination: '/1BWS-3/index.html',
      },
      {
        source: '/1BWS-3/',
        destination: '/1BWS-3/index.html',
      },
      {
        source: '/1bws-3',
        destination: '/1BWS-3/index.html',
      },
      {
        source: '/1bws-3/',
        destination: '/1BWS-3/index.html',
      },
      {
        source: '/1BWS-4',
        destination: '/1BWS-4/index.html',
      },
      {
        source: '/1BWS-4/',
        destination: '/1BWS-4/index.html',
      },
      {
        source: '/1bws-4',
        destination: '/1BWS-4/index.html',
      },
      {
        source: '/1bws-4/',
        destination: '/1BWS-4/index.html',
      },
      {
        source: '/1BWS-5',
        destination: '/1BWS-5/index.html',
      },
      {
        source: '/1BWS-5/',
        destination: '/1BWS-5/index.html',
      },
      {
        source: '/1bws-5',
        destination: '/1BWS-5/index.html',
      },
      {
        source: '/1bws-5/',
        destination: '/1BWS-5/index.html',
      },
      {
        source: '/1BWS-6',
        destination: '/1BWS-6/index.html',
      },
      {
        source: '/1BWS-6/',
        destination: '/1BWS-6/index.html',
      },
      {
        source: '/1bws-6',
        destination: '/1BWS-6/index.html',
      },
      {
        source: '/1bws-6/',
        destination: '/1BWS-6/index.html',
      },
      // Universal 1BWS_EP## motion graphics deck rewrites (all casing variants -> /1BWS_EP##/index.html)
      ...['1BWS_EP', '1bws_EP', '1bWS_EP', '1bws_ep'].flatMap((prefix) => [
        {
          source: `/${prefix}:ep(\\d+)`,
          destination: '/1BWS_EP:ep/index.html',
        },
        {
          source: `/${prefix}:ep(\\d+)/`,
          destination: '/1BWS_EP:ep/index.html',
        },
      ]),
      {
        source: '/1bws2',
        destination: '/1bws2/index.html',
      },
      {
        source: '/1bws2/',
        destination: '/1bws2/index.html',
      },
      {
        source: '/1bws2/en',
        destination: '/1bws2/index.html',
      },
      {
        source: '/1bws2/en/',
        destination: '/1bws2/index.html',
      },
      {
        source: '/1BWS2',
        destination: '/1bws2/index.html',
      },
      {
        source: '/1BWS2/',
        destination: '/1bws2/index.html',
      },
      {
        source: '/1BWS2/en',
        destination: '/1bws2/index.html',
      },
        {
          source: '/1BWS2/en/',
          destination: '/1bws2/index.html',
        },
      ],
      fallback: [],
    };
  },
  async headers() {
    return [
      {
        source: '/1BWS/assets/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
      {
        source: '/1BWS-2/assets/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
      {
        source: '/1BWS-2/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
        ],
      },
      {
        source: '/1BWS-2',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
        ],
      },
      {
        source: '/1bws-2',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
        ],
      },
      {
        source: '/1BWS-3/assets/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
      {
        source: '/1BWS-3/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
        ],
      },
      {
        source: '/1BWS-3',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
        ],
      },
      {
        source: '/1bws-3',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
        ],
      },
      {
        source: '/1BWS-4/assets/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
      {
        source: '/1BWS-4/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
        ],
      },
      {
        source: '/1BWS-4',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
        ],
      },
      {
        source: '/1bws-4',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
        ],
      },
      {
        source: '/1BWS-5/assets/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
      {
        source: '/1BWS-5/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
        ],
      },
      {
        source: '/1BWS-5',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
        ],
      },
      {
        source: '/1bws-5',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
        ],
      },
      {
        source: '/1BWS-6/assets/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
      // Permanent noindex ONLY for unlisted previews, internal ops, admin, and APIs
      {
        source: '/:path*',
        has: [{ type: 'query', key: 'preview' }],
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
        ],
      },
      {
        source: '/:path*',
        has: [{ type: 'query', key: 'draft' }],
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
        ],
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'ops\\.onebigworldshow\\.com' }],
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
        ],
      },
      {
        source: '/ops',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
        ],
      },
      {
        source: '/ops/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
        ],
      },
      {
        source: '/admin/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
        ],
      },
      {
        source: '/api/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
        ],
      },
      {
        source: '/1BWS/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
        ],
      },
      {
        source: '/1BWS',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
        ],
      },
      {
        source: '/1bws',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
        ],
      },
      // Universal 1BWS_EP## motion graphics deck headers (unlisted noindex + no-cache HTML + 24h assets)
      {
        source: '/1BWS_EP:ep(\\d+)/assets/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
      {
        source: '/1BWS_EP:ep(\\d+)/index.html',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
        ],
      },
      {
        source: '/1BWS_EP:ep(\\d+)/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
        ],
      },
      ...['1BWS_EP', '1bws_EP', '1bWS_EP', '1bws_ep'].flatMap((prefix) => [
        {
          source: `/${prefix}:ep(\\d+)`,
          headers: [
            {
              key: 'X-Robots-Tag',
              value: 'noindex, nofollow, noarchive, nosnippet',
            },
            {
              key: 'Cache-Control',
              value: 'no-cache, no-store, must-revalidate',
            },
          ],
        },
        {
          source: `/${prefix}:ep(\\d+)/`,
          headers: [
            {
              key: 'X-Robots-Tag',
              value: 'noindex, nofollow, noarchive, nosnippet',
            },
            {
              key: 'Cache-Control',
              value: 'no-cache, no-store, must-revalidate',
            },
          ],
        },
      ]),
      {
        source: '/1bws2/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
        ],
      },
      {
        source: '/1bws2',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
        ],
      },
      {
        source: '/1BWS2',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive, nosnippet',
          },
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
