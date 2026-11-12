import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { comparePassword, createSessionToken, COOKIE_NAME } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json(
        { error: 'Register Number / Staff ID and password are required' },
        { status: 400 }
      );
    }

    const trimmedUsername = username.trim();

    // Find user by username (or email)
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { username: trimmedUsername },
          { email: trimmedUsername },
        ],
      },
      include: {
        studentProfile: {
          include: {
            department: true,
            course: true,
            hostel: true,
            mentor: true,
            hod: true,
          },
        },
        department: true,
        hostel: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid credentials. User not found.' },
        { status: 401 }
      );
    }

    if (!user.isActive) {
      return NextResponse.json(
        { error: 'Your account has been deactivated. Please contact Super Admin.' },
        { status: 403 }
      );
    }

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      return NextResponse.json(
        { error: 'Invalid password. Please check and try again.' },
        { status: 401 }
      );
    }

    // Determine redirect based on role
    let redirectUrl = '/student';
    switch (user.role) {
      case 'SUPER_ADMIN':
        redirectUrl = '/admin';
        break;
      case 'DEAN':
      case 'ASSISTANT_DIRECTOR':
        redirectUrl = '/ad';
        break;
      case 'HOD':
        redirectUrl = '/hod';
        break;
      case 'MENTOR':
        redirectUrl = '/mentor';
        break;
      case 'WARDEN':
        redirectUrl = '/warden';
        break;
      case 'WATCHMAN':
        redirectUrl = '/watchman';
        break;
      case 'STUDENT':
      default:
        redirectUrl = '/student';
        break;
    }

    // Update lastLoginAt
    try {
      await prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      });
    } catch (e) {
      console.error('Failed to update lastLoginAt:', e);
    }

    // Create session token
    const token = await createSessionToken({
      userId: user.id,
      username: user.username,
      role: user.role,
      name: user.name,
    });

    // Log audit trail
    try {
      await prisma.auditLog.create({
        data: {
          userId: user.id,
          userName: user.name,
          userRole: user.role,
          action: 'LOGIN',
          entityType: 'USER',
          entityId: user.id,
          details: `User logged into ${user.role} portal.`,
        },
      });
    } catch (auditErr) {
      console.error('Audit log error:', auditErr);
    }

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
        designation: user.designation,
        isFirstLogin: user.isFirstLogin,
        studentProfile: user.studentProfile,
      },
      redirectUrl,
    });

    // Set HTTP-Only Cookie
    response.cookies.set({
      name: COOKIE_NAME,
      value: token,
      httpOnly: true,
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24, // 24 hours
    });

    return response;
  } catch (error: any) {
    console.error('Login API error:', error);
    const msg = error?.message || '';
    const isDbError =
      msg.includes("Can't reach database server") ||
      msg.includes('connection') ||
      msg.includes('connect') ||
      msg.includes('ECONNREFUSED') ||
      error?.code === 'P1001' ||
      error?.code === 'P1000' ||
      error?.code === 'P1017';

    let userFacingError = 'Authentication service error. Please try again.';
    if (isDbError) {
      if (process.env.VERCEL) {
        userFacingError =
          'Database connection failed on Vercel. Please ensure DATABASE_URL in Vercel Project Settings points to an accessible cloud PostgreSQL database (e.g. AWS RDS, Neon, Supabase) and is not set to localhost.';
      } else {
        userFacingError =
          'Local database connection failed. Please ensure PostgreSQL is running on port 5433.';
      }
    } else if (msg) {
      userFacingError = `Authentication error: ${msg}`;
    }

    return NextResponse.json(
      { error: userFacingError, code: error?.code },
      { status: 500 }
    );
  }
}

