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
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Super Admin access required' }, { status: 403 });
    }

    const { id } = params;
    const body = await request.json();
    const { actionType, overrideReason, targetStage, newDestination, newReason } = body;

    if (!overrideReason || !overrideReason.trim()) {
      return NextResponse.json(
        { error: 'Mandatory administrative override reason is required.' },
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
            hostel: true,
          },
        },
        approvals: true,
        qrCode: true,
      },
    });

    if (!outpass) {
      return NextResponse.json({ error: 'Outpass not found' }, { status: 404 });
    }

    const previousStatus = outpass.status;
    let nextStatus = previousStatus;
    let nextStage = outpass.currentStage;
    let approvalCreated = null;

    if (actionType === 'APPROVE_ON_BEHALF') {
      // If approving on behalf, determine target
      const stage = targetStage || outpass.currentStage;

      if (outpass.category === 'DAY_PASS') {
        if (stage === 'MENTOR') {
          nextStatus = 'PENDING_WARDEN';
          nextStage = 'WARDEN';
        } else if (stage === 'WARDEN' || stage === 'GATE') {
          nextStatus = 'READY_FOR_EXIT';
          nextStage = 'GATE';
        }
      } else {
        // REGULAR_OUTPASS
        if (stage === 'MENTOR') {
          nextStatus = 'PENDING_HOD';
          nextStage = 'HOD';
        } else if (stage === 'HOD') {
          nextStatus = 'PENDING_AD';
          nextStage = 'ASSISTANT_DIRECTOR';
        } else if (stage === 'ASSISTANT_DIRECTOR') {
          nextStatus = 'PENDING_WARDEN';
          nextStage = 'WARDEN';
        } else if (stage === 'WARDEN') {
          nextStatus = 'READY_FOR_EXIT';
          nextStage = 'GATE';
        }
      }

      // If became READY_FOR_EXIT, ensure QR code exists
      if (nextStatus === 'READY_FOR_EXIT') {
        const qrPayload = generateSecureQrPayload(outpass.id, outpass.student.registerNumber);
        const qrCodeDataUrl = await generateQrDataUrl(
          `DSU-VERIFY:${qrPayload}:${outpass.student.registerNumber}:${outpass.requestNumber}`
        );

        const returnDateTime = new Date(`${outpass.returnDate}T${outpass.returnTime || '23:59'}:00`);
        const expiresAt = new Date(returnDateTime.getTime() + 24 * 3600 * 1000);

        await prisma.outpassQrCode.upsert({
          where: { outpassRequestId: outpass.id },
          update: { qrPayload, qrCodeDataUrl, expiresAt, isValid: true },
          create: {
            outpassRequestId: outpass.id,
            qrPayload,
            qrCodeDataUrl,
            expiresAt,
            isValid: true,
          },
        });
      }

      // Record approval by Super Admin on behalf of stage
      approvalCreated = await prisma.outpassApproval.create({
        data: {
          outpassRequestId: outpass.id,
          stage: `ADMIN_OVERRIDE_${stage}`,
          approverId: user.id,
          approverName: `${user.name} (Admin Override)`,
          approverRole: 'SUPER_ADMIN',
          status: 'APPROVED',
          remarks: `[ADMIN OVERRIDE on behalf of ${stage}]: ${overrideReason.trim()}`,
        },
      });
    } else if (actionType === 'REJECT_OVERRIDE') {
      nextStatus = 'REJECTED';
      nextStage = 'COMPLETED';

      await prisma.outpassApproval.create({
        data: {
          outpassRequestId: outpass.id,
          stage: 'ADMIN_OVERRIDE_REJECT',
          approverId: user.id,
          approverName: `${user.name} (Admin Override)`,
          approverRole: 'SUPER_ADMIN',
          status: 'REJECTED',
          remarks: `[ADMINISTRATIVE REJECTION]: ${overrideReason.trim()}`,
        },
      });
    } else if (actionType === 'CANCEL_OVERRIDE') {
      nextStatus = 'CANCELLED';
      nextStage = 'COMPLETED';

      if (outpass.qrCode) {
        await prisma.outpassQrCode.update({
          where: { id: outpass.qrCode.id },
          data: { isValid: false },
        });
      }
    } else if (actionType === 'REOPEN_OVERRIDE') {
      nextStatus = 'PENDING_MENTOR';
      nextStage = 'MENTOR';
    } else if (actionType === 'CORRECT_INFO') {
      // Keep status, update info
    } else {
      return NextResponse.json({ error: 'Invalid override action type' }, { status: 400 });
    }

    // Update outpass request record with override metadata
    const updated = await prisma.outpassRequest.update({
      where: { id: outpass.id },
      data: {
        status: nextStatus,
        currentStage: nextStage,
        isOverridden: true,
        overrideReason: overrideReason.trim(),
        overriddenBy: user.name,
        overriddenAt: new Date(),
        destination: newDestination?.trim() || outpass.destination,
        reason: newReason?.trim() || outpass.reason,
      },
      include: {
        approvals: true,
        qrCode: true,
        student: { include: { user: true } },
      },
    });

    // Permanent audit log
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: `ADMIN_OVERRIDE_${actionType}`,
        entityType: 'OUTPASS',
        entityId: outpass.id,
        affectedRecord: outpass.requestNumber,
        previousValue: previousStatus,
        updatedValue: nextStatus,
        details: `Super Admin ${user.name} performed override [${actionType}] on outpass ${outpass.requestNumber}. Reason: ${overrideReason.trim()}`,
      },
    });

    // Notify student of administrative action
    await prisma.notification.create({
      data: {
        userId: outpass.student.userId,
        title: 'Administrative Decision on Outpass',
        message: `Your outpass ${outpass.requestNumber} status was updated to ${nextStatus.replace(/_/g, ' ')} by the University Administration. Reason: ${overrideReason.trim()}`,
        type: nextStatus === 'READY_FOR_EXIT' ? 'APPROVAL' : nextStatus === 'REJECTED' ? 'REJECTION' : 'INFO',
        link: `/student/outpass/${outpass.requestNumber}`,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Administrative override executed successfully. Status transitioned from ${previousStatus} to ${nextStatus}.`,
      outpass: updated,
    });
  } catch (err: any) {
    console.error('Error in administrative override:', err);
    return NextResponse.json({ error: 'Failed to execute administrative override' }, { status: 500 });
  }
}

