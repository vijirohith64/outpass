import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { studentIds, targetMentorId, sourceMentorId, reassignAll } = await request.json();

    if (!targetMentorId) {
      return NextResponse.json({ error: 'Target faculty mentor is required' }, { status: 400 });
    }

    const targetMentor = await prisma.user.findFirst({
      where: { id: targetMentorId, role: 'MENTOR' },
    });

    if (!targetMentor) {
      return NextResponse.json({ error: 'Target faculty mentor not found or invalid role' }, { status: 404 });
    }

    let updatedCount = 0;

    if (reassignAll && sourceMentorId) {
      const res = await prisma.student.updateMany({
        where: { mentorId: sourceMentorId, isDeleted: false },
        data: { mentorId: targetMentorId },
      });
      updatedCount = res.count;
    } else if (Array.isArray(studentIds) && studentIds.length > 0) {
      const res = await prisma.student.updateMany({
        where: { id: { in: studentIds } },
        data: { mentorId: targetMentorId },
      });
      updatedCount = res.count;
    } else {
      return NextResponse.json({ error: 'No students selected for reassignment' }, { status: 400 });
    }

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: 'REASSIGN_MENTEES',
        entityType: 'USER',
        entityId: targetMentorId,
        details: `Reassigned ${updatedCount} students to mentor ${targetMentor.name}.`,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Successfully reassigned ${updatedCount} students to ${targetMentor.name}!`,
      updatedCount,
    });
  } catch (err: any) {
    console.error('Error reassigning students:', err);
    return NextResponse.json({ error: 'Failed to reassign students' }, { status: 500 });
  }
}

