import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const logQueries = process.env.PERF_DB_LOG === '1';

const prismaClient =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: logQueries ? [{ emit: 'event', level: 'query' }, 'error'] :
      process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (logQueries && !globalForPrisma.prisma) {
  (prismaClient as PrismaClient<{ log: [{ emit: 'event'; level: 'query' }] }>).$on('query', (event) => {
    const match = event.query.match(/^\s*(\w+)[\s\S]*?\b(?:FROM|INTO|UPDATE)\s+(?:`?\w+`?\.)?[`"]?(\w+)/i);
    console.info('[perf-db]', JSON.stringify({ operation: match?.[1] ?? event.query.split(/\s/)[0],
      table: match?.[2] ?? null, ms: event.duration, at: event.timestamp.toISOString() }));
  });
}

export const prisma = prismaClient;

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
