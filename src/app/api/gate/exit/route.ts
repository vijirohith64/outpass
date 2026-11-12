import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== 'WATCHMAN' && user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized. Watchman credentials required.' }, { status: 403 });
    }

    const { outpassId, remarks } = await request.json();

    if (!outpassId) {
      return NextResponse.json({ error: 'Outpass ID is required' }, { status: 400 });
    }

    const outpass = await prisma.outpassRequest.findUnique({
      where: { id: outpassId },
      include: {
        student: {
          include: {
            user: true,
            hostel: true,
          },
        },
        exitRecord: true,
        qrCode: true,
      },
    });

    if (!outpass) {
      return NextResponse.json({ error: 'Outpass not found' }, { status: 404 });
    }

    if (outpass.exitRecord) {
      return NextResponse.json(
        { error: 'Security Alert: Exit has already been recorded for this outpass!' },
        { status: 400 }
      );
    }

    if (outpass.status !== 'READY_FOR_EXIT') {
      return NextResponse.json(
        { error: `Cannot allow exit. Outpass status is ${outpass.status.replace(/_/g, ' ')}.` },
        { status: 400 }
      );
    }

    const gateName = user.gateName || 'Main Gate 1';
    const exitTimestamp = new Date();

    // Create Exit Record
    const exitRecord = await prisma.exitRecord.create({
      data: {
        outpassRequestId: outpass.id,
        studentId: outpass.studentId,
        watchmanId: user.id,
        watchmanName: user.name,
        exitGate: gateName,
        exitTimestamp,
        remarks: remarks || 'Student verified and exited through campus gate.',
      },
    });

    // Update Outpass status to OUTSIDE_CAMPUS
    await prisma.outpassRequest.update({
      where: { id: outpass.id },
      data: {
        status: 'OUTSIDE_CAMPUS',
      },
    });

    // Increment scan count on QR code
    if (outpass.qrCode) {
      await prisma.outpassQrCode.update({
        where: { id: outpass.qrCode.id },
        data: {
          scanCount: { increment: 1 },
        },
      });
    }

    // Notify student
    await prisma.notification.create({
      data: {
        userId: outpass.student.userId,
        title: 'Campus Exit Recorded',
        message: `Your departure was logged at ${gateName} on ${exitTimestamp.toLocaleTimeString()}. Return on or before ${outpass.returnDate} ${outpass.returnTime}.`,
        type: 'EXIT',
        link: `/student/outpass/${outpass.requestNumber}`,
      },
    });

    // Notify Hostel Warden
    if (outpass.student.hostel?.wardenId) {
      await prisma.notification.create({
        data: {
          userId: outpass.student.hostel.wardenId,
          title: 'Student Exited Campus',
          message: `${outpass.student.user.name} (${outpass.student.registerNumber}, Room ${outpass.student.roomNumber}) exited at ${gateName}.`,
          type: 'EXIT',
          link: `/warden`,
        },
      });
    }

    // Audit Log
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: 'ALLOW_EXIT',
        entityType: 'OUTPASS',
        entityId: outpass.id,
        details: `Watchman ${user.name} recorded campus EXIT for ${outpass.student.user.name} (${outpass.requestNumber}) at ${gateName}.`,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Exit recorded successfully. Student is now marked as OUTSIDE CAMPUS.',
      exitRecord,
    });
  } catch (error: any) {
    console.error('Error recording exit:', error);
    return NextResponse.json({ error: 'Failed to record campus exit' }, { status: 500 });
  }
}

