import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Super Admin access required' }, { status: 403 });
    }

    const [departments, hostels, mentors, hods, deans, wardens, watchmen, students] = await Promise.all([
      prisma.department.findMany({
        include: {
          faculty: { where: { isDeleted: false, role: 'HOD' } },
        },
      }),
      prisma.hostel.findMany({
        include: {
          warden: true,
        },
      }),
      prisma.user.findMany({
        where: { isDeleted: false, role: 'MENTOR' },
        include: { department: true, mentorStudents: { select: { id: true } } },
      }),
      prisma.user.findMany({
        where: { isDeleted: false, role: 'HOD' },
        include: { department: true },
      }),
      prisma.user.findMany({
        where: { isDeleted: false, role: { in: ['DEAN', 'ASSISTANT_DIRECTOR'] } },
        include: { department: true },
      }),
      prisma.user.findMany({
        where: { isDeleted: false, role: 'WARDEN' },
        include: { hostel: true },
      }),
      prisma.user.findMany({
        where: { isDeleted: false, role: 'WATCHMAN' },
      }),
      prisma.student.findMany({
        where: { isDeleted: false },
        include: { user: true, department: true, mentor: true, hod: true },
        take: 300,
      }),
    ]);

    return NextResponse.json({
      departments,
      hostels,
      mentors,
      hods,
      deans,
      wardens,
      watchmen,
      students,
    });
  } catch (err: any) {
    console.error('Error fetching mapping data:', err);
    return NextResponse.json({ error: 'Failed to fetch mapping records' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Super Admin access required' }, { status: 403 });
    }

    const body = await request.json();
    const { mappingType, studentIds, targetMentorId, departmentId, targetHodId, targetDeanId, hostelId, targetWardenId, watchmanId, targetGateName, reason } = body;

    let updatedCount = 0;
    const auditReason = reason?.trim() || 'Super Admin organizational remapping';

    // 1. ASSIGN MENTOR TO STUDENTS
    if (mappingType === 'ASSIGN_MENTOR') {
      if (!targetMentorId || !studentIds || studentIds.length === 0) {
        return NextResponse.json({ error: 'Target mentor and at least one student must be selected' }, { status: 400 });
      }

      const mentorUser = await prisma.user.findUnique({ where: { id: targetMentorId } });
      if (!mentorUser) return NextResponse.json({ error: 'Target mentor not found' }, { status: 404 });

      const res = await prisma.student.updateMany({
        where: { id: { in: studentIds } },
        data: { mentorId: targetMentorId },
      });
      updatedCount = res.count;

      await prisma.auditLog.create({
        data: {
          userId: user.id,
          userName: user.name,
          userRole: user.role,
          action: 'MAPPING_ASSIGN_MENTOR',
          entityType: 'STUDENT',
          entityId: targetMentorId,
          details: `Assigned ${updatedCount} students to Mentor ${mentorUser.name}. Reason: ${auditReason}`,
        },
      });

      return NextResponse.json({
        success: true,
        message: `Successfully mapped ${updatedCount} students to Mentor ${mentorUser.name}!`,
      });
    }

    // 2. ASSIGN HOD TO DEPARTMENT
    if (mappingType === 'ASSIGN_HOD') {
      if (!departmentId || !targetHodId) {
        return NextResponse.json({ error: 'Department and Target HOD are required' }, { status: 400 });
      }

      const hodUser = await prisma.user.findUnique({ where: { id: targetHodId } });
      const dept = await prisma.department.findUnique({ where: { id: departmentId } });

      if (!hodUser || !dept) return NextResponse.json({ error: 'HOD or Department not found' }, { status: 404 });

      // Update Department
      await prisma.department.update({
        where: { id: departmentId },
        data: { hodUserId: targetHodId },
      });

      // Update HOD User's departmentId
      await prisma.user.update({
        where: { id: targetHodId },
        data: { departmentId: departmentId },
      });

      // Update all students of this department to point to the new HOD
      const studentRes = await prisma.student.updateMany({
        where: { departmentId: departmentId, isDeleted: false },
        data: { hodId: targetHodId },
      });

      await prisma.auditLog.create({
        data: {
          userId: user.id,
          userName: user.name,
          userRole: user.role,
          action: 'MAPPING_ASSIGN_HOD',
          entityType: 'DEPARTMENT',
          entityId: departmentId,
          details: `Assigned ${hodUser.name} as HOD of ${dept.name} (${dept.code}). Auto-updated ${studentRes.count} department students. Reason: ${auditReason}`,
        },
      });

      return NextResponse.json({
        success: true,
        message: `Assigned ${hodUser.name} as HOD of ${dept.name}! Updated ${studentRes.count} students.`,
      });
    }

    // 3. ASSIGN DEAN TO FACULTY / SCHOOL
    if (mappingType === 'ASSIGN_DEAN') {
      if (!departmentId || !targetDeanId) {
        return NextResponse.json({ error: 'School/Department and Target Dean are required' }, { status: 400 });
      }

      const deanUser = await prisma.user.findUnique({ where: { id: targetDeanId } });
      const dept = await prisma.department.findUnique({ where: { id: departmentId } });

      if (!deanUser || !dept) return NextResponse.json({ error: 'Dean or School not found' }, { status: 404 });

      const studentRes = await prisma.student.updateMany({
        where: { departmentId: departmentId, isDeleted: false },
        data: { deanId: targetDeanId },
      });

      await prisma.auditLog.create({
        data: {
          userId: user.id,
          userName: user.name,
          userRole: user.role,
          action: 'MAPPING_ASSIGN_DEAN',
          entityType: 'DEPARTMENT',
          entityId: departmentId,
          details: `Assigned ${deanUser.name} as Dean of ${dept.name}. Auto-updated ${studentRes.count} students. Reason: ${auditReason}`,
        },
      });

      return NextResponse.json({
        success: true,
        message: `Assigned ${deanUser.name} as Dean of ${dept.name}! Updated ${studentRes.count} students.`,
      });
    }

    // 4. ASSIGN WARDEN TO HOSTEL
    if (mappingType === 'ASSIGN_WARDEN') {
      if (!hostelId || !targetWardenId) {
        return NextResponse.json({ error: 'Hostel and Target Warden are required' }, { status: 400 });
      }

      const wardenUser = await prisma.user.findUnique({ where: { id: targetWardenId } });
      const hostel = await prisma.hostel.findUnique({ where: { id: hostelId } });

      if (!wardenUser || !hostel) return NextResponse.json({ error: 'Warden or Hostel not found' }, { status: 404 });

      await prisma.hostel.update({
        where: { id: hostelId },
        data: { wardenId: targetWardenId },
      });

      await prisma.user.update({
        where: { id: targetWardenId },
        data: { hostelId: hostelId },
      });

      await prisma.auditLog.create({
        data: {
          userId: user.id,
          userName: user.name,
          userRole: user.role,
          action: 'MAPPING_ASSIGN_WARDEN',
          entityType: 'HOSTEL',
          entityId: hostelId,
          details: `Assigned ${wardenUser.name} as Warden for ${hostel.name}. Reason: ${auditReason}`,
        },
      });

      return NextResponse.json({
        success: true,
        message: `Assigned ${wardenUser.name} as Warden for ${hostel.name}!`,
      });
    }

    // 5. ASSIGN WATCHMAN TO GATE
    if (mappingType === 'ASSIGN_WATCHMAN') {
      if (!watchmanId || !targetGateName) {
        return NextResponse.json({ error: 'Watchman and Gate Post name are required' }, { status: 400 });
      }

      const watchman = await prisma.user.findUnique({ where: { id: watchmanId } });
      if (!watchman) return NextResponse.json({ error: 'Watchman not found' }, { status: 404 });

      await prisma.user.update({
        where: { id: watchmanId },
        data: { gateName: targetGateName.trim() },
      });

      await prisma.auditLog.create({
        data: {
          userId: user.id,
          userName: user.name,
          userRole: user.role,
          action: 'MAPPING_ASSIGN_WATCHMAN',
          entityType: 'USER',
          entityId: watchmanId,
          details: `Assigned ${watchman.name} to gate post '${targetGateName.trim()}'. Reason: ${auditReason}`,
        },
      });

      return NextResponse.json({
        success: true,
        message: `Assigned ${watchman.name} to ${targetGateName.trim()}!`,
      });
    }

    return NextResponse.json({ error: 'Invalid mapping type' }, { status: 400 });
  } catch (err: any) {
    console.error('Error in mapping API:', err);
    return NextResponse.json({ error: 'Failed to execute assignment mapping' }, { status: 500 });
  }
}

