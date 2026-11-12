import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const departmentId = searchParams.get('departmentId');
    const hostelId = searchParams.get('hostelId');
    const status = searchParams.get('status');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const where: any = {};
    if (departmentId && departmentId !== 'ALL') {
      where.student = { ...where.student, departmentId };
    }
    if (hostelId && hostelId !== 'ALL') {
      where.student = { ...where.student, hostelId };
    }
    if (status && status !== 'ALL') {
      where.status = status;
    }
    if (startDate && endDate) {
      where.departureDate = {
        gte: startDate,
        lte: endDate,
      };
    }

    const [
      totalCount,
      approvedCount,
      rejectedCount,
      outsideCount,
      returnedCount,
      outpasses,
      departments,
      hostels,
    ] = await Promise.all([
      prisma.outpassRequest.count(),
      prisma.outpassRequest.count({
        where: { status: { in: ['READY_FOR_EXIT', 'OUTSIDE_CAMPUS', 'RETURNED'] } },
      }),
      prisma.outpassRequest.count({ where: { status: 'REJECTED' } }),
      prisma.outpassRequest.count({ where: { status: 'OUTSIDE_CAMPUS' } }),
      prisma.outpassRequest.count({ where: { status: 'RETURNED' } }),
      prisma.outpassRequest.findMany({
        where,
        include: {
          student: {
            include: {
              user: true,
              department: true,
              hostel: true,
              mentor: true,
            },
          },
          approvals: true,
          exitRecord: true,
          returnRecord: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.department.findMany(),
      prisma.hostel.findMany(),
    ]);

    // Calculate department-wise counts
    const deptStats = await Promise.all(
      departments.map(async (d) => {
        const count = await prisma.outpassRequest.count({
          where: { student: { departmentId: d.id } },
        });
        return { name: d.code, fullName: d.name, count };
      })
    );

    // Calculate hostel-wise counts
    const hostelStats = await Promise.all(
      hostels.map(async (h) => {
        const count = await prisma.outpassRequest.count({
          where: { student: { hostelId: h.id } },
        });
        return { name: h.name, count };
      })
    );

    return NextResponse.json({
      summary: {
        total: totalCount,
        approved: approvedCount,
        rejected: rejectedCount,
        outside: outsideCount,
        returned: returnedCount,
      },
      deptStats,
      hostelStats,
      outpasses,
    });
  } catch (err: any) {
    console.error('Error fetching admin reports:', err);
    return NextResponse.json({ error: 'Failed to generate reports' }, { status: 500 });
  }
}

