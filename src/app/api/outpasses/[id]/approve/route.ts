import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { generateSecureQrPayload, generateQrDataUrl } from '@/lib/qr';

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
    const body = await request.json().catch(() => ({}));
    const remarks = body.remarks || 'Approved and forwarded.';

    const outpass = await prisma.outpassRequest.findFirst({
      where: {
        OR: [{ id }, { requestNumber: id }],
      },
      include: {
        student: {
          include: {
            user: true,
            department: true,
            hostel: true,
            mentor: true,
            hod: true,
          },
        },
        approvals: true,
      },
    });

    if (!outpass) {
      return NextResponse.json({ error: 'Outpass request not found' }, { status: 404 });
    }

    let nextStatus = '';
    let nextStage = '';
    let stageKey = '';
    let notifyTargetUserIds: string[] = [];
    let notifyMessage = '';

    const isDayPass = outpass.category === 'DAY_PASS';

    // 1. MENTOR APPROVAL
    if (user.role === 'MENTOR') {
      if (outpass.status !== 'PENDING_MENTOR') {
        return NextResponse.json(
          { error: `This outpass is currently at ${outpass.status.replace(/_/g, ' ')} stage and cannot be approved by Mentor.` },
          { status: 400 }
        );
      }

      if (outpass.student.mentorId !== user.id) {
        return NextResponse.json(
          { error: 'Mentors are only permitted to approve students assigned to them.' },
          { status: 403 }
        );
      }

      stageKey = 'MENTOR';

      if (isDayPass) {
        // DAY PASS skips HOD and AD -> forwards directly to Warden
        nextStatus = 'PENDING_WARDEN';
        nextStage = 'WARDEN';

        // Notify warden of student's hostel
        if (outpass.student.hostel?.wardenId) {
          notifyTargetUserIds.push(outpass.student.hostel.wardenId);
        } else {
          const wardens = await prisma.user.findMany({ where: { role: 'WARDEN', isActive: true } });
          wardens.forEach((w) => notifyTargetUserIds.push(w.id));
        }
        notifyMessage = `Day Pass ${outpass.requestNumber} for ${outpass.student.user.name} approved by Mentor and forwarded directly to Warden for verification.`;
      } else {
        // REGULAR OUTPASS forwards to HOD
        nextStatus = 'PENDING_HOD';
        nextStage = 'HOD';

        if (outpass.student.hodId) {
          notifyTargetUserIds.push(outpass.student.hodId);
        }
        notifyMessage = `Regular Outpass ${outpass.requestNumber} for ${outpass.student.user.name} approved by Mentor and forwarded for HOD approval.`;
      }
    }
    // 2. HOD APPROVAL
    else if (user.role === 'HOD') {
      if (isDayPass) {
        return NextResponse.json(
          { error: 'Day Pass requests do not require HOD approval and cannot be processed here.' },
          { status: 400 }
        );
      }

      if (outpass.status !== 'PENDING_HOD') {
        return NextResponse.json(
          { error: `This outpass is currently at ${outpass.status.replace(/_/g, ' ')} stage and cannot be approved by HOD.` },
          { status: 400 }
        );
      }

      if (user.departmentId && outpass.student.departmentId !== user.departmentId) {
        return NextResponse.json(
          { error: 'HODs are only permitted to approve students of their own department.' },
          { status: 403 }
        );
      }

      stageKey = 'HOD';
      nextStatus = 'PENDING_AD';
      nextStage = 'ASSISTANT_DIRECTOR';

      // Find AD user
      const adUsers = await prisma.user.findMany({
        where: { role: 'ASSISTANT_DIRECTOR', isActive: true },
      });
      adUsers.forEach((ad) => notifyTargetUserIds.push(ad.id));
      notifyMessage = `Outpass ${outpass.requestNumber} for ${outpass.student.user.name} approved by HOD and awaiting AD approval.`;
    }
    // 3. ASSISTANT DIRECTOR APPROVAL
    else if (user.role === 'ASSISTANT_DIRECTOR') {
      if (isDayPass) {
        return NextResponse.json(
          { error: 'Day Pass requests do not require Assistant Director approval and cannot be processed here.' },
          { status: 400 }
        );
      }

      if (outpass.status !== 'PENDING_AD') {
        return NextResponse.json(
          { error: `This outpass is currently at ${outpass.status.replace(/_/g, ' ')} stage and cannot be approved by AD.` },
          { status: 400 }
        );
      }

      stageKey = 'ASSISTANT_DIRECTOR';
      nextStatus = 'PENDING_WARDEN';
      nextStage = 'WARDEN';

      // Notify warden of student's hostel
      if (outpass.student.hostel?.wardenId) {
        notifyTargetUserIds.push(outpass.student.hostel.wardenId);
      } else {
        const wardens = await prisma.user.findMany({ where: { role: 'WARDEN', isActive: true } });
        wardens.forEach((w) => notifyTargetUserIds.push(w.id));
      }
      notifyMessage = `Outpass ${outpass.requestNumber} for ${outpass.student.user.name} sanctioned by AD and forwarded for Warden verification.`;
    }
    // 4. WARDEN APPROVAL
    else if (user.role === 'WARDEN') {
      if (outpass.status !== 'PENDING_WARDEN') {
        return NextResponse.json(
          { error: `This outpass is currently at ${outpass.status.replace(/_/g, ' ')} stage and cannot be approved by Warden.` },
          { status: 400 }
        );
      }

      stageKey = 'WARDEN';
      nextStatus = 'READY_FOR_EXIT';
      nextStage = 'GATE';

      // Generate unique QR payload and Base64 QR code image
      const qrPayload = generateSecureQrPayload(outpass.id, outpass.student.registerNumber);
      const qrCodeDataUrl = await generateQrDataUrl(
        `DSU-VERIFY:${qrPayload}:${outpass.student.registerNumber}:${outpass.requestNumber}`
      );

      // Return date + 24 hours expiry
      const returnDateTime = new Date(`${outpass.returnDate}T${outpass.returnTime || '23:59'}:00`);
      const expiresAt = new Date(returnDateTime.getTime() + 24 * 3600 * 1000);

      await prisma.outpassQrCode.upsert({
        where: { outpassRequestId: outpass.id },
        update: {
          qrPayload,
          qrCodeDataUrl,
          expiresAt,
          isValid: true,
          scanCount: 0,
        },
        create: {
          outpassRequestId: outpass.id,
          qrPayload,
          qrCodeDataUrl,
          expiresAt,
          isValid: true,
          scanCount: 0,
        },
      });

      // Notify watchmen
      const watchmen = await prisma.user.findMany({ where: { role: 'WATCHMAN', isActive: true } });
      watchmen.forEach((wm) => notifyTargetUserIds.push(wm.id));
      notifyMessage = `Outpass ${outpass.requestNumber} for ${outpass.student.user.name} has been approved by Warden and is READY FOR EXIT.`;
    } else {
      return NextResponse.json({ error: 'Your role is not authorized to approve outpasses' }, { status: 403 });
    }

    // Record Approval in OutpassApproval table
    await prisma.outpassApproval.create({
      data: {
        outpassRequestId: outpass.id,
        stage: stageKey,
        approverId: user.id,
        approverName: user.name,
        approverRole: user.role,
        status: 'APPROVED',
        remarks,
      },
    });

    // Update Outpass status
    const updated = await prisma.outpassRequest.update({
      where: { id: outpass.id },
      data: {
        status: nextStatus,
        currentStage: nextStage,
      },
      include: {
        approvals: true,
        qrCode: true,
        student: {
          include: {
            user: true,
            department: true,
            hostel: true,
          },
        },
      },
    });

    // Notify Student
    await prisma.notification.create({
      data: {
        userId: outpass.student.userId,
        title: `Outpass Approved by ${user.role.replace(/_/g, ' ')}`,
        message:
          nextStatus === 'READY_FOR_EXIT'
            ? `Congratulations! Your outpass ${outpass.requestNumber} is fully approved and Ready for Exit. Your QR code is now generated.`
            : `Your outpass ${outpass.requestNumber} was approved by ${user.name} and forwarded to ${nextStage.replace(/_/g, ' ')}.`,
        type: nextStatus === 'READY_FOR_EXIT' ? 'APPROVAL' : 'INFO',
        link: `/student/outpass/${outpass.requestNumber}`,
      },
    });

    // Notify Next Authority
    for (const targetId of notifyTargetUserIds) {
      await prisma.notification.create({
        data: {
          userId: targetId,
          title: 'Outpass Pending Your Action',
          message: notifyMessage,
          type: 'APPROVAL',
          link: `/${nextStage.toLowerCase().replace(/_/g, '')}`,
        },
      });
    }

    // Audit Log
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: `APPROVE_${stageKey}`,
        entityType: 'OUTPASS',
        entityId: outpass.id,
        details: `${user.name} (${user.role}) approved outpass ${outpass.requestNumber}. Remarks: ${remarks}`,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Outpass approved successfully by ${user.role.replace(/_/g, ' ')}!`,
      outpass: updated,
    });
  } catch (error: any) {
    console.error('Error approving outpass:', error);
    return NextResponse.json({ error: 'Failed to process approval' }, { status: 500 });
  }
}

