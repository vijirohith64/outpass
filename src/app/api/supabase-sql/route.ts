import { NextResponse } from 'next/server';
import { SUPABASE_INIT_SQL } from '@/lib/supabaseInitSql';

export const dynamic = 'force-dynamic';

export async function GET() {
  return new NextResponse(SUPABASE_INIT_SQL, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': 'inline; filename="dsu-supabase-init.sql"',
    },
  });
}

