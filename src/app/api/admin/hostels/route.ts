import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const hostels = await prisma.hostel.findMany({
      include: {
        rooms: true,
        warden: true,
        students: true,
      },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json({ hostels });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to fetch hostels' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { name, block, gender, wardenId } = await request.json();

    if (!name || !gender) {
      return NextResponse.json({ error: 'Hostel name and gender are required' }, { status: 400 });
    }

    const hostel = await prisma.hostel.create({
      data: {
        name: name.trim(),
        block: block?.trim() || null,
        gender,
        wardenId: wardenId || null,
      },
    });

    return NextResponse.json({ success: true, hostel });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to create hostel' }, { status: 500 });
  }
}

