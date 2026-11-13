import { PrismaClient } from '@prisma/client';

function getDatabaseUrl(): string | undefined {
  let url = process.env.DATABASE_URL;
  if (!url) return undefined;

  // If connecting to Supabase pooler (port 6543), PgBouncer, or Supabase host,
  // ensure pgbouncer=true is appended to disable prepared statements.
  // This prevents error 42P05: prepared statement "s2" already exists.
  const isPgBouncer =
    url.includes('pooler.supabase.com') ||
    url.includes(':6543') ||
    url.includes('supabase.co') ||
    url.includes('pgbouncer');

  if (isPgBouncer && !url.includes('pgbouncer=true')) {
    const separator = url.includes('?') ? '&' : '?';
    url = `${url}${separator}pgbouncer=true`;
  }

  return url;
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const configuredUrl = getDatabaseUrl();

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(configuredUrl ? { datasources: { db: { url: configuredUrl } } } : {}),
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export default prisma;
