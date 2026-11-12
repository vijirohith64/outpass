import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const statusFilter = searchParams.get('status');
    const categoryFilter = searchParams.get('category');
    const search = searchParams.get('search');

    let whereCondition: any = { isDeleted: false };

    if (user.role === 'STUDENT') {
      if (!user.studentProfile) {
        return NextResponse.json({ outpasses: [] });
      }
      whereCondition.studentId = user.studentProfile.id;
    } else if (user.role === 'MENTOR') {
      // Mentor sees outpasses for students assigned to this mentor
      whereCondition.student = {
        mentorId: user.id,
      };
      if (statusFilter === 'PENDING') {
        whereCondition.status = 'PENDING_MENTOR';
      }
    } else if (user.role === 'HOD') {
      // HOD receives ONLY Regular Outpass requests (Day Pass must NEVER appear)
      whereCondition.category = 'REGULAR_OUTPASS';
      whereCondition.student = {
        departmentId: user.departmentId || undefined,
      };
      if (statusFilter === 'PENDING') {
        whereCondition.status = 'PENDING_HOD';
      }
    } else if (user.role === 'ASSISTANT_DIRECTOR') {
      // AD receives ONLY Regular Outpass requests (Day Pass must NEVER appear)
      whereCondition.category = 'REGULAR_OUTPASS';
      if (statusFilter === 'PENDING') {
        whereCondition.status = 'PENDING_AD';
      }
    } else if (user.role === 'WARDEN') {
      // Warden receives Day Pass (from mentor) AND Regular Outpass (from AD)
      if (user.hostelId) {
        whereCondition.student = {
          hostelId: user.hostelId,
        };
      }
      if (statusFilter === 'PENDING') {
        whereCondition.status = 'PENDING_WARDEN';
      }
    } else if (user.role === 'WATCHMAN') {
      // Watchman sees passes ready for gate action
      if (statusFilter === 'ACTIVE') {
        whereCondition.status = { in: ['READY_FOR_EXIT', 'OUTSIDE_CAMPUS'] };
      }
    }

    // Explicit category filter if provided
    if (categoryFilter && categoryFilter !== 'ALL') {
      whereCondition.category = categoryFilter;
    }

    if (statusFilter && statusFilter !== 'PENDING' && statusFilter !== 'ACTIVE' && statusFilter !== 'ALL') {
      whereCondition.status = statusFilter;
    }

    if (search) {
      whereCondition.OR = [
        { requestNumber: { contains: search } },
        { destination: { contains: search } },
        { reason: { contains: search } },
        { student: { registerNumber: { contains: search } } },
        { student: { user: { name: { contains: search } } } },
      ];
    }

    const outpasses = await prisma.outpassRequest.findMany({
      where: whereCondition,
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
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ outpasses });
  } catch (error: any) {
    console.error('Error fetching outpasses:', error);
    return NextResponse.json({ error: 'Failed to fetch outpass requests' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'STUDENT' || !user.studentProfile) {
      return NextResponse.json(
        { error: 'Only registered students can apply for an outpass' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      category,
      reason,
      destination,
      departureDate,
      departureTime,
      returnDate,
      returnTime,
      parentMobile,
      emergencyContact,
    } = body;

    const chosenCategory = category === 'DAY_PASS' ? 'DAY_PASS' : 'REGULAR_OUTPASS';

    if (!reason || !destination || !departureDate || !departureTime || !returnDate || !returnTime) {
      return NextResponse.json(
        { error: 'Please provide all mandatory travel details' },
        { status: 400 }
      );
    }

    // Check if student already has an active or pending outpass
    const activePass = await prisma.outpassRequest.findFirst({
      where: {
        studentId: user.studentProfile.id,
        isDeleted: false,
        status: {
          in: ['PENDING_MENTOR', 'PENDING_HOD', 'PENDING_AD', 'PENDING_WARDEN', 'READY_FOR_EXIT', 'OUTSIDE_CAMPUS'],
        },
      },
    });

    if (activePass) {
      return NextResponse.json(
        {
          error: `You already have an active or pending ${activePass.category === 'DAY_PASS' ? 'Day Pass' : 'Outpass'} (${activePass.requestNumber} - ${activePass.status.replace(/_/g, ' ')}). You cannot submit a new one until it is completed or cancelled.`,
        },
        { status: 400 }
      );
    }

    // Generate unique Request Number
    const count = await prisma.outpassRequest.count();
    const currentYear = new Date().getFullYear();
    const formattedSeq = String(count + 1).padStart(4, '0');
    const prefix = chosenCategory === 'DAY_PASS' ? 'DSU-DP' : 'DSU-OP';
    const requestNumber = `${prefix}-${currentYear}-${formattedSeq}`;

    // Create Outpass Request with category
    const newRequest = await prisma.outpassRequest.create({
      data: {
        requestNumber,
        category: chosenCategory,
        studentId: user.studentProfile.id,
        reason,
        destination,
        departureDate,
        departureTime,
        returnDate,
        returnTime,
        parentMobile: parentMobile || user.studentProfile.parentMobile,
        emergencyContact: emergencyContact || user.studentProfile.studentMobile,
        status: 'PENDING_MENTOR',
        currentStage: 'MENTOR',
        approvals: chosenCategory === 'DAY_PASS' ? {
          create: [
            {
              stage: 'HOD',
              approverId: user.studentProfile.hodId || user.id,
              approverName: 'Department Head',
              approverRole: 'HOD',
              status: 'NOT_REQUIRED',
              remarks: 'Approval not required for Day Pass category.',
            },
            {
              stage: 'ASSISTANT_DIRECTOR',
              approverId: user.studentProfile.hodId || user.id,
              approverName: 'Assistant Director',
              approverRole: 'ASSISTANT_DIRECTOR',
              status: 'NOT_REQUIRED',
              remarks: 'Directorate sanction not required for Day Pass category.',
            },
          ],
        } : undefined,
      },
      include: {
        student: {
          include: {
            user: true,
            department: true,
            mentor: true,
            hod: true,
            hostel: true,
          },
        },
      },
    });

    // Notify assigned mentor
    if (user.studentProfile.mentorId) {
      await prisma.notification.create({
        data: {
          userId: user.studentProfile.mentorId,
          title: `New ${chosenCategory === 'DAY_PASS' ? 'Day Pass' : 'Regular Outpass'} Request`,
          message: `Student ${user.name} (${user.studentProfile.registerNumber}) applied for a ${chosenCategory === 'DAY_PASS' ? 'Day Pass' : 'Regular Outpass'} to ${destination}.`,
          type: 'APPROVAL',
          link: `/mentor`,
        },
      });
    }

    // Notify student
    await prisma.notification.create({
      data: {
        userId: user.id,
        title: `${chosenCategory === 'DAY_PASS' ? 'Day Pass' : 'Outpass'} Request Submitted`,
        message: `Your ${chosenCategory === 'DAY_PASS' ? 'Day Pass' : 'Outpass'} request ${requestNumber} has been submitted and routed to Mentor ${user.studentProfile.mentor?.name || ''} for approval.`,
        type: 'INFO',
        link: `/student/outpass/${requestNumber}`,
      },
    });

    // Audit Log
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: `SUBMIT_${chosenCategory}`,
        entityType: 'OUTPASS',
        entityId: newRequest.id,
        affectedRecord: requestNumber,
        details: `Student applied for ${chosenCategory} ${requestNumber} to ${destination} (${departureDate} ${departureTime} to ${returnDate} ${returnTime}).`,
      },
    });

    return NextResponse.json({
      success: true,
      message: `${chosenCategory === 'DAY_PASS' ? 'Day Pass' : 'Regular Outpass'} request submitted successfully!`,
      outpass: newRequest,
    });
  } catch (error: any) {
    console.error('Error creating outpass:', error);
    return NextResponse.json({ error: 'Failed to create outpass request' }, { status: 500 });
  }
}
