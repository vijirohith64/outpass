import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import bcrypt from 'bcryptjs';
import { generateTemporaryPassword } from '@/lib/excel';

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Super Admin access required' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role');
    const search = searchParams.get('search');
    const status = searchParams.get('status'); // 'all', 'active', 'inactive'

    const where: any = {
      isDeleted: false,
    };

    if (role && role !== 'ALL') {
      if (role === 'DEAN') {
        where.role = { in: ['DEAN', 'ASSISTANT_DIRECTOR'] };
      } else {
        where.role = role;
      }
    }

    if (status === 'active') {
      where.isActive = true;
    } else if (status === 'inactive') {
      where.isActive = false;
    }

    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { name: { contains: q } },
        { username: { contains: q } },
        { email: { contains: q } },
        { mobile: { contains: q } },
        { staffId: { contains: q } },
        { gateName: { contains: q } },
      ];
    }

    const users = await prisma.user.findMany({
      where,
      include: {
        department: true,
        hostel: true,
        studentProfile: {
          include: {
            department: true,
            course: true,
            hostel: true,
            mentor: { select: { id: true, name: true, username: true } },
            hod: { select: { id: true, name: true, username: true } },
            dean: { select: { id: true, name: true, username: true } },
            _count: { select: { outpassRequests: true } },
          },
        },
        _count: {
          select: {
            mentorStudents: true,
            hodStudents: true,
            deanStudents: true,
            approvals: true,
            exitRecords: true,
            returnRecords: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Compute role counts for dashboard tabs
    const counts = await prisma.user.groupBy({
      by: ['role'],
      where: { isDeleted: false },
      _count: { id: true },
    });

    const roleCounts: Record<string, number> = {
      ALL: 0,
      STUDENT: 0,
      MENTOR: 0,
      HOD: 0,
      DEAN: 0,
      WARDEN: 0,
      WATCHMAN: 0,
      SUPER_ADMIN: 0,
    };

    let total = 0;
    counts.forEach((c) => {
      total += c._count.id;
      if (c.role === 'ASSISTANT_DIRECTOR' || c.role === 'DEAN') {
        roleCounts.DEAN = (roleCounts.DEAN || 0) + c._count.id;
      } else if (roleCounts[c.role] !== undefined) {
        roleCounts[c.role] = c._count.id;
      }
    });
    roleCounts.ALL = total;

    const sanitizedUsers = users.map(({ passwordHash, ...rest }) => rest);
    return NextResponse.json({
      success: true,
      users: sanitizedUsers,
      roleCounts,
    });
  } catch (err: any) {
    console.error('Error in admin users GET:', err);
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Super Admin access required' }, { status: 403 });
    }

    const {
      username,
      name,
      email,
      role,
      designation,
      mobile,
      staffId,
      departmentId,
      hostelId,
      gateName,
      initialPassword,
    } = await request.json();

    if (!username || !name || !role) {
      return NextResponse.json(
        { error: 'Username/Staff ID, full name and role are required' },
        { status: 400 }
      );
    }

    const trimmedUsername = username.trim();

    // Check existing
    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { username: trimmedUsername },
          ...(staffId?.trim() ? [{ staffId: staffId.trim() }] : []),
          ...(email?.trim() ? [{ email: email.trim().toLowerCase() }] : []),
        ],
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: `An account with ID or email "${trimmedUsername}" already exists.` },
        { status: 400 }
      );
    }

    const plainPassword = initialPassword?.trim() || generateTemporaryPassword();
    const passwordHash = await bcrypt.hash(plainPassword, 10);

    const newUser = await prisma.user.create({
      data: {
        username: trimmedUsername,
        staffId: staffId?.trim() || (role !== 'STUDENT' ? trimmedUsername : null),
        name: name.trim(),
        email: email?.trim() ? email.trim().toLowerCase() : null,
        role,
        designation: designation?.trim() || null,
        mobile: mobile?.trim() || null,
        departmentId: departmentId || null,
        hostelId: hostelId || null,
        gateName: role === 'WATCHMAN' ? gateName?.trim() || 'Main Gate 1' : null,
        passwordHash,
        isFirstLogin: true,
        isActive: true,
      },
    });

    // If HOD role and departmentId provided, associate HOD with department
    if (role === 'HOD' && departmentId) {
      await prisma.department.update({
        where: { id: departmentId },
        data: { hodUserId: newUser.id },
      });
    }

    // If WARDEN role and hostelId provided, associate Warden with hostel
    if (role === 'WARDEN' && hostelId) {
      await prisma.hostel.update({
        where: { id: hostelId },
        data: { wardenId: newUser.id },
      });
    }

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: 'CREATE_USER',
        entityType: 'USER',
        entityId: newUser.id,
        details: `Created new ${newUser.role} account for ${newUser.name} (${newUser.username}). Temporary password assigned.`,
      },
    });

    const { passwordHash: _, ...sanitized } = newUser;
    return NextResponse.json({
      success: true,
      message: `Account created successfully. Initial temporary password: ${plainPassword}`,
      temporaryPassword: plainPassword,
      user: sanitized,
    });
  } catch (err: any) {
    console.error('Error in admin users POST:', err);
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Super Admin access required' }, { status: 403 });
    }

    const { targetUserId, action, newPassword, isActive, editData } = await request.json();

    if (!targetUserId) {
      return NextResponse.json({ error: 'Target user ID is required' }, { status: 400 });
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
      include: { studentProfile: true },
    });

    if (!targetUser) {
      return NextResponse.json({ error: 'User account not found' }, { status: 404 });
    }

    // 1. Reset Password Action
    if (action === 'RESET_PASSWORD') {
      const generatedPassword = newPassword?.trim() || generateTemporaryPassword();
      const passwordHash = await bcrypt.hash(generatedPassword, 10);

      await prisma.user.update({
        where: { id: targetUserId },
        data: {
          passwordHash,
          isFirstLogin: true,
        },
      });

      await prisma.auditLog.create({
        data: {
          userId: user.id,
          userName: user.name,
          userRole: user.role,
          action: 'RESET_PASSWORD',
          entityType: 'USER',
          entityId: targetUserId,
          details: `Super Admin reset password for ${targetUser.name} (${targetUser.username}). Account flagged for mandatory password change on first login.`,
        },
      });

      return NextResponse.json({
        success: true,
        message: `Password for ${targetUser.name} (${targetUser.username}) has been successfully reset.`,
        temporaryPassword: generatedPassword,
      });
    }

    // 2. Toggle Active Status
    if (action === 'TOGGLE_STATUS') {
      const updatedStatus = Boolean(isActive);

      const updated = await prisma.user.update({
        where: { id: targetUserId },
        data: {
          isActive: updatedStatus,
        },
      });

      await prisma.auditLog.create({
        data: {
          userId: user.id,
          userName: user.name,
          userRole: user.role,
          action: updatedStatus ? 'ACTIVATE_USER' : 'DEACTIVATE_USER',
          entityType: 'USER',
          entityId: targetUserId,
          details: `Super Admin changed account status for ${targetUser.name} (${targetUser.username}) to ${
            updatedStatus ? 'ACTIVE' : 'DEACTIVATED'
          }.`,
        },
      });

      return NextResponse.json({
        success: true,
        message: `Account for ${targetUser.name} is now ${updated.isActive ? 'Active' : 'Deactivated'}.`,
        isActive: updated.isActive,
      });
    }

    // 3. Edit User Profile
    if (action === 'EDIT_USER') {
      const {
        name,
        email,
        mobile,
        designation,
        staffId,
        departmentId,
        hostelId,
        gateName,
        // Student specific fields
        year,
        section,
        roomNumber,
        block,
        parentMobile,
        mentorId,
        hodId,
        deanId,
      } = editData || {};

      const updatedUser = await prisma.user.update({
        where: { id: targetUserId },
        data: {
          name: name?.trim() || targetUser.name,
          email: email?.trim() ? email.trim().toLowerCase() : targetUser.email,
          mobile: mobile?.trim() || targetUser.mobile,
          designation: designation?.trim() ?? targetUser.designation,
          staffId: staffId?.trim() ?? targetUser.staffId,
          departmentId: departmentId || targetUser.departmentId,
          hostelId: hostelId || targetUser.hostelId,
          gateName: gateName?.trim() ?? targetUser.gateName,
        },
      });

      // Update student profile if applicable
      if (targetUser.role === 'STUDENT' && targetUser.studentProfile) {
        await prisma.student.update({
          where: { userId: targetUserId },
          data: {
            year: year ?? targetUser.studentProfile.year,
            section: section ?? targetUser.studentProfile.section,
            roomNumber: roomNumber ?? targetUser.studentProfile.roomNumber,
            block: block ?? targetUser.studentProfile.block,
            studentMobile: mobile?.trim() || targetUser.studentProfile.studentMobile,
            parentMobile: parentMobile?.trim() || targetUser.studentProfile.parentMobile,
            departmentId: departmentId || targetUser.studentProfile.departmentId,
            hostelId: hostelId || targetUser.studentProfile.hostelId,
            mentorId: mentorId || targetUser.studentProfile.mentorId,
            hodId: hodId || targetUser.studentProfile.hodId,
            deanId: deanId || targetUser.studentProfile.deanId,
          },
        });
      }

      await prisma.auditLog.create({
        data: {
          userId: user.id,
          userName: user.name,
          userRole: user.role,
          action: 'UPDATE_USER',
          entityType: 'USER',
          entityId: targetUserId,
          details: `Super Admin updated account details for ${targetUser.name} (${targetUser.username}).`,
        },
      });

      return NextResponse.json({
        success: true,
        message: `Account details for ${targetUser.name} updated successfully.`,
        user: updatedUser,
      });
    }

    return NextResponse.json({ error: 'Invalid PATCH action specified' }, { status: 400 });
  } catch (err: any) {
    console.error('Error in admin users PATCH:', err);
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Super Admin access required' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const targetUserId = searchParams.get('id');

    if (!targetUserId) {
      return NextResponse.json({ error: 'Target user ID is required' }, { status: 400 });
    }

    if (targetUserId === user.id) {
      return NextResponse.json({ error: 'You cannot delete your own Super Admin account' }, { status: 400 });
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
      include: {
        studentProfile: {
          include: {
            _count: { select: { outpassRequests: true, exitRecords: true, returnRecords: true } },
          },
        },
        _count: {
          select: {
            approvals: true,
            exitRecords: true,
            returnRecords: true,
          },
        },
      },
    });

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if account has historical outpass/security records
    const studentOutpasses = targetUser.studentProfile?._count.outpassRequests || 0;
    const staffApprovals = targetUser._count.approvals || 0;
    const staffExits = targetUser._count.exitRecords || 0;
    const staffReturns = targetUser._count.returnRecords || 0;

    const hasHistoricalRecords =
      studentOutpasses > 0 || staffApprovals > 0 || staffExits > 0 || staffReturns > 0;

    if (hasHistoricalRecords) {
      // Soft deletion: deactivate and mark deleted to preserve historical audit logs
      await prisma.user.update({
        where: { id: targetUserId },
        data: {
          isActive: false,
          isDeleted: true,
        },
      });

      if (targetUser.studentProfile) {
        await prisma.student.update({
          where: { userId: targetUserId },
          data: { isDeleted: true },
        });
      }

      await prisma.auditLog.create({
        data: {
          userId: user.id,
          userName: user.name,
          userRole: user.role,
          action: 'SOFT_DELETE_USER',
          entityType: 'USER',
          entityId: targetUserId,
          details: `Soft-deleted and archived account for ${targetUser.name} (${targetUser.username}) to protect historical outpass and approval records.`,
        },
      });

      return NextResponse.json({
        success: true,
        softDeleted: true,
        message: `Account for ${targetUser.name} has been archived (soft-deleted). Historical outpass records and approval logs remain preserved.`,
      });
    }

    // If no records, permanent delete
    if (targetUser.studentProfile) {
      await prisma.student.delete({
        where: { userId: targetUserId },
      });
    }

    await prisma.user.delete({
      where: { id: targetUserId },
    });

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: 'DELETE_USER',
        entityType: 'USER',
        entityId: targetUserId,
        details: `Permanently deleted account for ${targetUser.name} (${targetUser.username}) as it had no linked outpass records.`,
      },
    });

    return NextResponse.json({
      success: true,
      softDeleted: false,
      message: `Account for ${targetUser.name} has been permanently deleted.`,
    });
  } catch (err: any) {
    console.error('Error in admin users DELETE:', err);
    return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 });
  }
}
