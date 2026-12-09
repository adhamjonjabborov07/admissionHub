import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
  const universities = await prisma.university.findMany({
    select: { slug: true, updatedAt: true },
  });

  const staticRoutes = [
    '',
    '/universities',
    '/summer-programs',
    '/calculator',
    '/compare',
    '/saved',
    '/profile',
    '/methodology',
    '/about',
    '/privacy',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));

  const uniRoutes = universities.map((u) => ({
    url: `${baseUrl}/universities/${u.slug}`,
    lastModified: u.updatedAt,
  }));

  return [...staticRoutes, ...uniRoutes];
}
