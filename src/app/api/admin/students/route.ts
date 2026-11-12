import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser, hashPassword } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const departmentId = searchParams.get('departmentId');
    const hostelId = searchParams.get('hostelId');
    const search = searchParams.get('search');

    const where: any = {};
    if (departmentId) where.departmentId = departmentId;
    if (hostelId) where.hostelId = hostelId;
    if (search) {
      where.OR = [
        { registerNumber: { contains: search } },
        { user: { name: { contains: search } } },
      ];
    }

    const students = await prisma.student.findMany({
      where,
      include: {
        user: true,
        department: true,
        course: true,
        hostel: {
          include: {
            warden: true,
          },
        },
        mentor: true,
        hod: true,
        outpassRequests: {
          take: 3,
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { registerNumber: 'asc' },
    });

    return NextResponse.json({ students });
  } catch (err: any) {
    console.error('Error in admin students GET:', err);
    return NextResponse.json({ error: 'Failed to fetch students' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = await request.json();
    const {
      name,
      registerNumber,
      departmentId,
      courseId,
      year,
      section,
      studentMobile,
      parentMobile,
      hostelId,
      roomNumber,
      mentorId,
      hodId,
      photoUrl,
      initialPassword,
    } = body;

    if (
      !name ||
      !registerNumber ||
      !departmentId ||
      !year ||
      !section ||
      !studentMobile ||
      !parentMobile ||
      !hostelId ||
      !roomNumber ||
      !mentorId ||
      !hodId
    ) {
      return NextResponse.json(
        { error: 'All fields including assigned Mentor, HOD, and Hostel are mandatory.' },
        { status: 400 }
      );
    }

    const trimmedRegNo = registerNumber.trim();

    // Check if register number exists
    const existing = await prisma.user.findUnique({
      where: { username: trimmedRegNo },
    });

    if (existing) {
      return NextResponse.json(
        { error: `Student with Register Number ${trimmedRegNo} already exists.` },
        { status: 400 }
      );
    }

    const tempPassword = initialPassword?.trim() || 'Password@123';
    const passwordHash = await hashPassword(tempPassword);

    // Create User record and Student profile in single transaction
    const result = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          username: trimmedRegNo,
          name: name.trim(),
          role: 'STUDENT',
          mobile: studentMobile.trim(),
          passwordHash,
          isFirstLogin: true, // Forces student to change password on first login!
        },
      });

      const newStudent = await tx.student.create({
        data: {
          userId: newUser.id,
          registerNumber: trimmedRegNo,
          departmentId,
          courseId: courseId || null,
          year,
          section,
          studentMobile: studentMobile.trim(),
          parentMobile: parentMobile.trim(),
          hostelId,
          roomNumber: roomNumber.trim(),
          mentorId,
          hodId,
          photoUrl: photoUrl || '/images/default-avatar.svg',
        },
        include: {
          user: true,
          department: true,
          hostel: true,
          mentor: true,
          hod: true,
        },
      });

      return newStudent;
    });

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: 'CREATE_STUDENT_ACCOUNT',
        entityType: 'STUDENT',
        entityId: result.id,
        details: `Admin created student ${result.user.name} (${result.registerNumber}) with assigned Mentor and HOD.`,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Student account created successfully. Initial temporary password: ${tempPassword}`,
      student: result,
    });
  } catch (err: any) {
    console.error('Error in admin students POST:', err);
    return NextResponse.json({ error: 'Failed to create student account' }, { status: 500 });
  }
}

