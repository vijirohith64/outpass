import { NextResponse } from 'next/server';
import { SUPABASE_SEED_SQL } from '@/lib/supabaseSeedSql';

export const dynamic = 'force-dynamic';

export async function GET() {
  return new NextResponse(SUPABASE_SEED_SQL, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': 'inline; filename="dsu-supabase-seed.sql"',
    },
  });
}

