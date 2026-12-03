import type { MetadataRoute } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://nisflow.finance';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/privacy', '/terms', '/tools/', '/login', '/register'],
        disallow: [
          '/api/',
          '/dashboard',
          '/admin',
          '/accounts',
          '/transactions',
          '/investments',
          '/ipos',
          '/loans',
          '/people',
          '/payables',
          '/receivables',
          '/reconciliation',
          '/recurring',
          '/reports',
          '/rules',
          '/savings-goals',
          '/settings',
          '/spending',
          '/tax-calculator',
          '/tax-records',
          '/documents',
          '/insights',
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
