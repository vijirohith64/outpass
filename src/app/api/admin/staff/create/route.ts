import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import bcrypt from 'bcryptjs';
import { generateTemporaryPassword } from '@/lib/excel';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Super Admin access required' }, { status: 403 });
    }

    const body = await request.json();
    const {
      role, // MENTOR, HOD, DEAN, WARDEN, WATCHMAN, SUPER_ADMIN
      name,
      staffId,
      departmentId,
      hostelId,
      gateName,
      mobile,
      email,
      designation,
      customPassword,
      assignedStudentIds,
    } = body;

    if (!role || !name || !staffId) {
      return NextResponse.json({ error: 'Role, Staff Name, and Staff ID are mandatory fields' }, { status: 400 });
    }

    const trimmedStaffId = staffId.trim();

    // Check duplicate username / staffId
    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { username: trimmedStaffId },
          { staffId: trimmedStaffId },
          ...(email?.trim() ? [{ email: email.trim().toLowerCase() }] : []),
        ],
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: `An account with Staff ID / Login ID '${trimmedStaffId}' or email already exists.` },
        { status: 400 }
      );
    }

    const tempPassword = customPassword?.trim() || generateTemporaryPassword();
    const passwordHash = await bcrypt.hash(tempPassword, 10);

    const defaultDesignation =
      designation?.trim() ||
      (role === 'MENTOR'
        ? 'Faculty Mentor'
        : role === 'HOD'
        ? 'Head of Department'
        : role === 'DEAN'
        ? 'Dean of Faculty / School'
        : role === 'WARDEN'
        ? 'Hostel Warden'
        : role === 'WATCHMAN'
        ? 'Gate Security'
        : 'Administrator');

    // Create user
    const newUser = await prisma.user.create({
      data: {
        username: trimmedStaffId,
        staffId: trimmedStaffId,
        email: email?.trim() ? email.trim().toLowerCase() : `${trimmedStaffId.toLowerCase()}@dsuniversity.ac.in`,
        passwordHash,
        role,
        name: name.trim(),
        mobile: mobile?.trim() || null,
        designation: defaultDesignation,
        departmentId: departmentId || null,
        hostelId: hostelId || null,
        gateName: gateName?.trim() || null,
        isFirstLogin: true,
        isActive: true,
      },
    });

    // If HOD, map department's hodUserId
    if (role === 'HOD' && departmentId) {
      await prisma.department.update({
        where: { id: departmentId },
        data: { hodUserId: newUser.id },
      });
    }

    // If Warden, map hostel's wardenId
    if (role === 'WARDEN' && hostelId) {
      await prisma.hostel.update({
        where: { id: hostelId },
        data: { wardenId: newUser.id },
      });
    }

    // If Mentor and students assigned
    let assignedCount = 0;
    if (role === 'MENTOR' && Array.isArray(assignedStudentIds) && assignedStudentIds.length > 0) {
      const res = await prisma.student.updateMany({
        where: { id: { in: assignedStudentIds } },
        data: { mentorId: newUser.id },
      });
      assignedCount = res.count;
    }

    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: `CREATE_${role}_ACCOUNT`,
        entityType: 'USER',
        entityId: newUser.id,
        details: `Super Admin provisioned ${role} account for ${newUser.name} (Staff ID: ${trimmedStaffId}). Temp password generated.`,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Successfully created ${role} account for ${newUser.name}!`,
      staff: {
        id: newUser.id,
        name: newUser.name,
        role: newUser.role,
        staffId: trimmedStaffId,
        loginId: trimmedStaffId,
        temporaryPassword: tempPassword,
        designation: newUser.designation,
        departmentId: newUser.departmentId,
        hostelId: newUser.hostelId,
        gateName: newUser.gateName,
        assignedCount,
      },
    });
  } catch (err: any) {
    console.error('Error creating staff account:', err);
    return NextResponse.json({ error: 'Failed to create staff account' }, { status: 500 });
  }
}

