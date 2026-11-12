import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;

    const outpass = await prisma.outpassRequest.findFirst({
      where: {
        OR: [
          { id: id },
          { requestNumber: id },
        ],
      },
      include: {
        student: {
          include: {
            user: true,
            department: true,
            course: true,
            hostel: true,
            mentor: true,
            hod: true,
          },
        },
        approvals: {
          include: {
            approver: true,
          },
          orderBy: { timestamp: 'asc' },
        },
        qrCode: true,
        exitRecord: {
          include: {
            watchman: true,
          },
        },
        returnRecord: {
          include: {
            watchman: true,
          },
        },
      },
    });

    if (!outpass) {
      return NextResponse.json({ error: 'Outpass request not found' }, { status: 404 });
    }

    // Role-based visibility check
    if (user.role === 'STUDENT' && outpass.student.userId !== user.id) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    return NextResponse.json({ outpass });
  } catch (error: any) {
    console.error('Error fetching outpass:', error);
    return NextResponse.json({ error: 'Failed to fetch outpass request' }, { status: 500 });
  }
}

// Student cancel request
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'STUDENT') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const outpass = await prisma.outpassRequest.findFirst({
      where: {
        OR: [{ id }, { requestNumber: id }],
        student: { userId: user.id },
      },
    });

    if (!outpass) {
      return NextResponse.json({ error: 'Outpass not found' }, { status: 404 });
    }

    if (outpass.status === 'OUTSIDE_CAMPUS' || outpass.status === 'RETURNED') {
      return NextResponse.json(
        { error: 'Cannot cancel an outpass that has already departed campus' },
        { status: 400 }
      );
    }

    await prisma.outpassRequest.update({
      where: { id: outpass.id },
      data: {
        status: 'CANCELLED',
        currentStage: 'COMPLETED',
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: 'CANCEL_OUTPASS',
        entityType: 'OUTPASS',
        entityId: outpass.id,
        details: `Student cancelled outpass ${outpass.requestNumber}.`,
      },
    });

    return NextResponse.json({ success: true, message: 'Outpass cancelled successfully' });
  } catch (err: any) {
    console.error('Error cancelling outpass:', err);
    return NextResponse.json({ error: 'Failed to cancel outpass' }, { status: 500 });
  }
}

