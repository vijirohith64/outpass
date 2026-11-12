import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const now = new Date();

    const [
      // 1. Student stats
      totalStudents,
      activeStudents,
      inactiveStudents,

      // 2. Faculty stats
      totalFaculty,
      totalMentors,
      totalHODs,
      totalADs,
      totalWardens,
      totalWatchmen,

      // 3. Outpass stats
      totalOutpasses,
      dayPassCount,
      regularOutpassCount,
      pendingOutpasses,
      approvedOutpasses,
      rejectedOutpasses,
      outsideStudentsCount,
      returnedCount,
      todayExitsCount,
      todayReturnsCount,

      // 4. Overdue check
      outsidePasses,

      // 5. Relations
      departments,
      hostels,
      allPasses,
    ] = await Promise.all([
      prisma.student.count({ where: { isDeleted: false } }),
      prisma.student.count({ where: { isDeleted: false, user: { isActive: true } } }),
      prisma.student.count({ where: { isDeleted: false, user: { isActive: false } } }),

      prisma.user.count({ where: { isDeleted: false, role: { in: ['MENTOR', 'HOD', 'ASSISTANT_DIRECTOR', 'WARDEN', 'WATCHMAN'] } } }),
      prisma.user.count({ where: { isDeleted: false, role: 'MENTOR' } }),
      prisma.user.count({ where: { isDeleted: false, role: 'HOD' } }),
      prisma.user.count({ where: { isDeleted: false, role: 'ASSISTANT_DIRECTOR' } }),
      prisma.user.count({ where: { isDeleted: false, role: 'WARDEN' } }),
      prisma.user.count({ where: { isDeleted: false, role: 'WATCHMAN' } }),

      prisma.outpassRequest.count({ where: { isDeleted: false } }),
      prisma.outpassRequest.count({ where: { isDeleted: false, category: 'DAY_PASS' } }),
      prisma.outpassRequest.count({ where: { isDeleted: false, category: 'REGULAR_OUTPASS' } }),
      prisma.outpassRequest.count({
        where: {
          isDeleted: false,
          status: { in: ['PENDING_MENTOR', 'PENDING_HOD', 'PENDING_AD', 'PENDING_WARDEN'] },
        },
      }),
      prisma.outpassRequest.count({
        where: {
          isDeleted: false,
          status: { in: ['READY_FOR_EXIT', 'OUTSIDE_CAMPUS', 'RETURNED'] },
        },
      }),
      prisma.outpassRequest.count({ where: { isDeleted: false, status: 'REJECTED' } }),
      prisma.outpassRequest.count({ where: { isDeleted: false, status: 'OUTSIDE_CAMPUS' } }),
      prisma.outpassRequest.count({ where: { isDeleted: false, status: 'RETURNED' } }),
      prisma.exitRecord.count({ where: { exitTimestamp: { gte: todayStart } } }),
      prisma.returnRecord.count({ where: { returnTimestamp: { gte: todayStart } } }),

      prisma.outpassRequest.findMany({
        where: { isDeleted: false, status: 'OUTSIDE_CAMPUS' },
        select: { returnDate: true, returnTime: true },
      }),

      prisma.department.findMany({
        include: {
          students: { where: { isDeleted: false } },
        },
      }),
      prisma.hostel.findMany({
        include: {
          students: { where: { isDeleted: false } },
        },
      }),
      prisma.outpassRequest.findMany({
        where: { isDeleted: false },
        select: {
          category: true,
          status: true,
          createdAt: true,
          student: { select: { departmentId: true, hostelId: true } },
        },
      }),
    ]);

    // Calculate overdue students
    const overdueCount = outsidePasses.filter((op) => {
      const scheduled = new Date(`${op.returnDate}T${op.returnTime || '20:00'}:00`);
      return now > scheduled;
    }).length;

    // Department-wise student & outpass stats
    const deptStats = departments.map((d) => {
      const passesForDept = allPasses.filter((p) => p.student.departmentId === d.id).length;
      return {
        id: d.id,
        code: d.code,
        name: d.name,
        studentCount: d.students.length,
        outpassCount: passesForDept,
      };
    });

    // Hostel-wise student & outpass stats
    const hostelStats = hostels.map((h) => {
      const passesForHostel = allPasses.filter((p) => p.student.hostelId === h.id).length;
      return {
        id: h.id,
        name: h.name,
        gender: h.gender,
        studentCount: h.students.length,
        outpassCount: passesForHostel,
      };
    });

    // Day Pass vs Regular Outpass Comparison
    const categoryComparison = [
      { name: 'Day Pass', count: dayPassCount, fill: '#C5A059' },
      { name: 'Regular Outpass', count: regularOutpassCount, fill: '#4A151B' },
    ];

    // Status breakdown
    const statusBreakdown = [
      { name: 'Pending', count: pendingOutpasses, fill: '#D97706' },
      { name: 'Approved', count: approvedOutpasses, fill: '#059669' },
      { name: 'Rejected', count: rejectedOutpasses, fill: '#DC2626' },
      { name: 'Outside', count: outsideStudentsCount, fill: '#2563EB' },
      { name: 'Returned', count: returnedCount, fill: '#0D9488' },
    ];

    // Trends (last 7 days)
    const trendsLast7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' });

      const dayPasses = allPasses.filter((p) => {
        const pDate = new Date(p.createdAt).toISOString().slice(0, 10);
        return pDate === dateStr && p.category === 'DAY_PASS';
      }).length;

      const regularPasses = allPasses.filter((p) => {
        const pDate = new Date(p.createdAt).toISOString().slice(0, 10);
        return pDate === dateStr && p.category === 'REGULAR_OUTPASS';
      }).length;

      trendsLast7Days.push({
        date: label,
        dayPass: dayPasses,
        regularPass: regularPasses,
        total: dayPasses + regularPasses,
      });
    }

    return NextResponse.json({
      students: {
        total: totalStudents,
        active: activeStudents,
        inactive: inactiveStudents,
      },
      faculty: {
        total: totalFaculty,
        mentors: totalMentors,
        hods: totalHODs,
        ads: totalADs,
        wardens: totalWardens,
        watchmen: totalWatchmen,
      },
      outpasses: {
        total: totalOutpasses,
        dayPass: dayPassCount,
        regularOutpass: regularOutpassCount,
        pending: pendingOutpasses,
        approved: approvedOutpasses,
        rejected: rejectedOutpasses,
        outside: outsideStudentsCount,
        returned: returnedCount,
        overdue: overdueCount,
        todayExits: todayExitsCount,
        todayReturns: todayReturnsCount,
      },
      deptStats,
      hostelStats,
      categoryComparison,
      statusBreakdown,
      trendsLast7Days,
    });
  } catch (err: any) {
    console.error('Error in admin stats API:', err);
    return NextResponse.json({ error: 'Failed to compute admin statistics' }, { status: 500 });
  }
}

