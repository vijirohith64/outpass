import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const { rejectionReason } = await request.json();

    if (!rejectionReason || !rejectionReason.trim()) {
      return NextResponse.json(
        { error: 'Rejection reason is mandatory. Please state the reason for declining this request.' },
        { status: 400 }
      );
    }

    const outpass = await prisma.outpassRequest.findFirst({
      where: {
        OR: [{ id }, { requestNumber: id }],
      },
      include: {
        student: {
          include: {
            user: true,
          },
        },
      },
    });

    if (!outpass) {
      return NextResponse.json({ error: 'Outpass request not found' }, { status: 404 });
    }

    // Role checks
    if (user.role === 'MENTOR' && outpass.student.mentorId !== user.id) {
      return NextResponse.json({ error: 'You are not assigned to this student' }, { status: 403 });
    }

    // Record Rejection
    await prisma.outpassApproval.create({
      data: {
        outpassRequestId: outpass.id,
        stage: user.role,
        approverId: user.id,
        approverName: user.name,
        approverRole: user.role,
        status: 'REJECTED',
        remarks: rejectionReason.trim(),
      },
    });

    const updated = await prisma.outpassRequest.update({
      where: { id: outpass.id },
      data: {
        status: 'REJECTED',
        currentStage: 'COMPLETED',
        rejectionReason: rejectionReason.trim(),
        rejectedByRole: user.role,
        rejectedByName: user.name,
        rejectedAt: new Date(),
      },
    });

    // Notify Student immediately
    await prisma.notification.create({
      data: {
        userId: outpass.student.userId,
        title: `Outpass Request Rejected by ${user.role.replace(/_/g, ' ')}`,
        message: `Your outpass ${outpass.requestNumber} was rejected by ${user.name}. Reason: ${rejectionReason.trim()}`,
        type: 'REJECTION',
        link: `/student/outpass/${outpass.requestNumber}`,
      },
    });

    // Audit Log
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: `REJECT_${user.role}`,
        entityType: 'OUTPASS',
        entityId: outpass.id,
        details: `${user.name} (${user.role}) rejected outpass ${outpass.requestNumber}. Reason: ${rejectionReason.trim()}`,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Outpass has been rejected and student has been notified.',
      outpass: updated,
    });
  } catch (error: any) {
    console.error('Error rejecting outpass:', error);
    return NextResponse.json({ error: 'Failed to process rejection' }, { status: 500 });
  }
}

