import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const departments = await prisma.department.findMany({
      include: {
        courses: true,
        students: true,
        faculty: true,
      },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json({ departments });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch departments' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { code, name, hodUserId } = await request.json();

    if (!code || !name) {
      return NextResponse.json({ error: 'Code and name are required' }, { status: 400 });
    }

    const dept = await prisma.department.create({
      data: {
        code: code.trim().toUpperCase(),
        name: name.trim(),
        hodUserId: hodUserId || null,
      },
    });

    return NextResponse.json({ success: true, department: dept });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to create department' }, { status: 500 });
  }
}

