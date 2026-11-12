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
            mentor: true,
          },
        },
        returnRecord: true,
        qrCode: true,
      },
    });

    if (!outpass) {
      return NextResponse.json({ error: 'Outpass not found' }, { status: 404 });
    }

    if (outpass.returnRecord) {
      return NextResponse.json(
        { error: 'Security Alert: Return has already been recorded for this outpass!' },
        { status: 400 }
      );
    }

    if (outpass.status !== 'OUTSIDE_CAMPUS') {
      return NextResponse.json(
        { error: `Cannot mark returned. Student is not currently outside campus (status: ${outpass.status}).` },
        { status: 400 }
      );
    }

    const gateName = user.gateName || 'Main Gate 1';
    const returnTimestamp = new Date();

    // Check if late
    const scheduledReturn = new Date(`${outpass.returnDate}T${outpass.returnTime || '20:00'}:00`);
    let isLate = false;
    let lateDurationMinutes = 0;

    if (returnTimestamp > scheduledReturn) {
      isLate = true;
      const diffMs = returnTimestamp.getTime() - scheduledReturn.getTime();
      lateDurationMinutes = Math.floor(diffMs / (1000 * 60));
    }

    // Create Return Record
    const returnRecord = await prisma.returnRecord.create({
      data: {
        outpassRequestId: outpass.id,
        studentId: outpass.studentId,
        watchmanId: user.id,
        watchmanName: user.name,
        returnGate: gateName,
        returnTimestamp,
        isLate,
        lateDurationMinutes,
        remarks: remarks || (isLate ? `Returned late by ${lateDurationMinutes} minutes.` : 'Returned on time.'),
      },
    });

    // Update Outpass status to RETURNED and close QR
    await prisma.outpassRequest.update({
      where: { id: outpass.id },
      data: {
        status: 'RETURNED',
        currentStage: 'COMPLETED',
      },
    });

    if (outpass.qrCode) {
      await prisma.outpassQrCode.update({
        where: { id: outpass.qrCode.id },
        data: {
          isValid: false,
          scanCount: { increment: 1 },
        },
      });
    }

    // Notify student
    await prisma.notification.create({
      data: {
        userId: outpass.student.userId,
        title: isLate ? 'Campus Return Logged (Overdue)' : 'Campus Return Recorded',
        message: isLate
          ? `Your return was logged at ${gateName}. You reported ${lateDurationMinutes} minutes past scheduled return time.`
          : `Your safe return to campus was logged at ${gateName}. Welcome back!`,
        type: isLate ? 'ALERT' : 'RETURN',
        link: `/student/outpass/${outpass.requestNumber}`,
      },
    });

    // Notify Warden
    if (outpass.student.hostel?.wardenId) {
      await prisma.notification.create({
        data: {
          userId: outpass.student.hostel.wardenId,
          title: `Student Returned ${isLate ? '(LATE)' : 'to Campus'}`,
          message: `${outpass.student.user.name} (${outpass.student.registerNumber}) marked returned at ${gateName}.${isLate ? ` Overdue by ${lateDurationMinutes} mins.` : ''}`,
          type: isLate ? 'ALERT' : 'RETURN',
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
        action: 'MARK_RETURNED',
        entityType: 'OUTPASS',
        entityId: outpass.id,
        details: `Watchman ${user.name} recorded RETURN for ${outpass.student.user.name} (${outpass.requestNumber}) at ${gateName}.${isLate ? ` OVERDUE by ${lateDurationMinutes} mins.` : ''}`,
      },
    });

    return NextResponse.json({
      success: true,
      message: isLate
        ? `Return recorded. Note: Student returned late by ${lateDurationMinutes} minutes.`
        : 'Return marked successfully. Outpass cycle completed.',
      returnRecord,
    });
  } catch (error: any) {
    console.error('Error recording return:', error);
    return NextResponse.json({ error: 'Failed to record return' }, { status: 500 });
  }
}

