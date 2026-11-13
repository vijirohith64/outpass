import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  const isVercel = Boolean(process.env.VERCEL);
  const dbUrl = process.env.DATABASE_URL || '';
  const isLocalhostDb = dbUrl.includes('localhost') || dbUrl.includes('127.0.0.1');

  const diagnostics: Record<string, any> = {
    timestamp: new Date().toISOString(),
    environment: isVercel ? 'vercel-production' : process.env.NODE_ENV,
    databaseUrlConfigured: Boolean(dbUrl),
    databaseHostType: isLocalhostDb ? 'localhost (Local Machine Only)' : 'Cloud / Remote Database',
    jwtSecretConfigured: Boolean(process.env.JWT_SECRET),
  };

  if (isVercel && isLocalhostDb) {
    return NextResponse.json(
      {
        status: 'misconfigured',
        error:
          'DATABASE_URL points to localhost, which is unreachable from Vercel cloud serverless functions. Please configure a cloud PostgreSQL database (e.g. AWS RDS, Neon, Supabase) in Vercel Project Settings -> Environment Variables.',
        diagnostics,
      },
      { status: 503 }
    );
  }

  try {
    // Probe database connectivity
    await prisma.$queryRaw`SELECT 1;`;
    
    let userCount = 0;
    try {
      userCount = await prisma.user.count();
    } catch (tableErr: any) {
      if (tableErr.code === 'P2021' || tableErr.message?.includes('does not exist')) {
        return NextResponse.json(
          {
            status: 'tables_missing',
            database: 'connected',
            error: 'Connected to Supabase PostgreSQL, but database tables (users, outpasses, etc.) do not exist yet.',
            hint: 'Visit /setup-db in your browser to initialize in 1 click, or run "node scripts/setup-supabase.js \"YOUR_SUPABASE_URI\"" locally.',
            diagnostics,
          },
          { status: 503 }
        );
      }
      throw tableErr;
    }

    return NextResponse.json({
      status: 'healthy',
      database: 'connected',
      totalUsers: userCount,
      diagnostics,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        status: 'unhealthy',
        error: error.message || 'Failed to connect to database',
        code: error.code,
        diagnostics,
        hint: isVercel
          ? 'Make sure DATABASE_URL is set in Vercel Settings -> Environment Variables and allows external connections (enable SSL with ?sslmode=require if required).'
          : 'Make sure your local PostgreSQL service is running on the configured port.',
      },
      { status: 503 }
    );
  }
}

