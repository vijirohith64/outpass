import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const [
      currentlyOutside,
      todayExitsCount,
      todayReturnsCount,
      outsideStudents,
      recentExitRecords,
      recentReturnRecords,
    ] = await Promise.all([
      // 1. Total currently outside
      prisma.outpassRequest.count({
        where: { status: 'OUTSIDE_CAMPUS' },
      }),
      // 2. Today's exits
      prisma.exitRecord.count({
        where: { exitTimestamp: { gte: todayStart } },
      }),
      // 3. Today's returns
      prisma.returnRecord.count({
        where: { returnTimestamp: { gte: todayStart } },
      }),
      // 4. Detailed list of outside students
      prisma.outpassRequest.findMany({
        where: { status: 'OUTSIDE_CAMPUS' },
        include: {
          student: {
            include: {
              user: true,
              department: true,
              hostel: true,
              mentor: true,
            },
          },
          exitRecord: true,
          qrCode: true,
        },
        orderBy: { updatedAt: 'desc' },
      }),
      // 5. Recent exits
      prisma.exitRecord.findMany({
        take: 10,
        orderBy: { exitTimestamp: 'desc' },
        include: {
          student: {
            include: {
              user: true,
              department: true,
              hostel: true,
            },
          },
          outpassRequest: true,
        },
      }),
      // 6. Recent returns
      prisma.returnRecord.findMany({
        take: 10,
        orderBy: { returnTimestamp: 'desc' },
        include: {
          student: {
            include: {
              user: true,
              department: true,
              hostel: true,
            },
          },
          outpassRequest: true,
        },
      }),
    ]);

    // Check how many of the currently outside students are overdue
    const now = new Date();
    const overdueStudents = outsideStudents.filter((op) => {
      const scheduled = new Date(`${op.returnDate}T${op.returnTime || '20:00'}:00`);
      return now > scheduled;
    });

    return NextResponse.json({
      currentlyOutside,
      todayExitsCount,
      todayReturnsCount,
      overdueCount: overdueStudents.length,
      outsideStudents,
      overdueStudents,
      recentExitRecords,
      recentReturnRecords,
    });
  } catch (error: any) {
    console.error('Error fetching gate stats:', error);
    return NextResponse.json({ error: 'Failed to fetch gate statistics' }, { status: 500 });
  }
}

