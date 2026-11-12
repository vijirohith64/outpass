import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== 'WATCHMAN' && user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized gate access' }, { status: 403 });
    }

    const { rawPayload } = await request.json();

    if (!rawPayload || !rawPayload.trim()) {
      return NextResponse.json({ error: 'No QR code payload provided' }, { status: 400 });
    }

    const payload = rawPayload.trim();

    // The QR text might be formatted as: "DSU-VERIFY:<token>:<regNo>:<outpassId>"
    // or direct token "DSU_SEC_..." or Outpass Number "DSU-OP-2026-0001"
    let searchToken = payload;
    let searchOutpassNumber = '';

    if (payload.startsWith('DSU-VERIFY:')) {
      const parts = payload.split(':');
      if (parts[1]) searchToken = parts[1];
      if (parts[3]) searchOutpassNumber = parts[3];
    } else if (payload.startsWith('DSU-OP-') || payload.startsWith('DSU-DP-')) {
      searchOutpassNumber = payload;
    }

    // Lookup outpass via QR code payload OR request number
    let qrRecord = await prisma.outpassQrCode.findFirst({
      where: {
        OR: [
          { qrPayload: searchToken },
          { qrPayload: payload },
        ],
      },
      include: {
        outpassRequest: {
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
              orderBy: { timestamp: 'asc' },
            },
            exitRecord: true,
            returnRecord: true,
            qrCode: true,
          },
        },
      },
    });

    let outpass: any = qrRecord?.outpassRequest;

    if (!outpass && searchOutpassNumber) {
      outpass = await prisma.outpassRequest.findUnique({
        where: { requestNumber: searchOutpassNumber },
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
            orderBy: { timestamp: 'asc' },
          },
          qrCode: true,
          exitRecord: true,
          returnRecord: true,
        },
      });
      if (outpass?.qrCode) {
        qrRecord = outpass.qrCode as any;
      }
    }

    if (!outpass) {
      return NextResponse.json(
        {
          valid: false,
          error: 'Invalid QR Code. No corresponding university outpass found in the database.',
        },
        { status: 404 }
      );
    }

    // Check approvals based on category (Day Pass requires Mentor + Warden; Regular requires Mentor + HOD + AD + Warden)
    const isDayPass = outpass.category === 'DAY_PASS';
    const hasMentor = outpass.approvals.some((a: any) => a.stage === 'MENTOR' && a.status === 'APPROVED');
    const hasHOD = outpass.approvals.some((a: any) => a.stage === 'HOD' && a.status === 'APPROVED');
    const hasAD = outpass.approvals.some((a: any) => a.stage === 'ASSISTANT_DIRECTOR' && a.status === 'APPROVED');
    const hasWarden = outpass.approvals.some((a: any) => a.stage === 'WARDEN' && a.status === 'APPROVED');

    const allApproved = isDayPass ? (hasMentor && hasWarden) : (hasMentor && hasHOD && hasAD && hasWarden);

    // Check dates and overdue
    const now = new Date();
    const scheduledReturn = new Date(`${outpass.returnDate}T${outpass.returnTime || '20:00'}:00`);
    const isOverdue = outpass.status === 'OUTSIDE_CAMPUS' && now > scheduledReturn;

    // Determine permissions
    let canExit = false;
    let canReturn = false;
    let statusMessage = '';

    if (outpass.status === 'READY_FOR_EXIT') {
      canExit = true;
      statusMessage = 'Verified: Outpass is approved and ready for exit.';
    } else if (outpass.status === 'OUTSIDE_CAMPUS') {
      canReturn = true;
      statusMessage = isOverdue
        ? 'Warning: Student is returning OVERDUE past expected reporting time!'
        : 'Verified: Student is currently outside campus and ready to mark returned.';
    } else if (outpass.status === 'RETURNED') {
      statusMessage = 'Security Alert: This outpass has already completed return and cannot be reused.';
    } else if (outpass.status === 'REJECTED') {
      statusMessage = `Access Denied: This outpass was rejected by ${outpass.rejectedByRole}.`;
    } else {
      statusMessage = `Incomplete: Outpass has not completed all mandatory approvals. Current status: ${outpass.status.replace(/_/g, ' ')}`;
    }

    return NextResponse.json({
      valid: true,
      canExit,
      canReturn,
      isOverdue,
      allApproved,
      statusMessage,
      outpass,
      qrRecord,
    });
  } catch (error: any) {
    console.error('Error verifying QR code:', error);
    return NextResponse.json({ error: 'Failed to process QR code verification' }, { status: 500 });
  }
}
