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
    const msg = error?.message || 'Authentication error';
    const code = error?.code || 'UNKNOWN';

    let userFacingError = msg;
    if (!process.env.DATABASE_URL) {
      userFacingError =
        'DATABASE_URL environment variable is missing in Vercel Project Settings. Please add it and redeploy.';
    } else if (process.env.VERCEL && (process.env.DATABASE_URL.includes('localhost') || process.env.DATABASE_URL.includes('127.0.0.1'))) {
      userFacingError =
        'DATABASE_URL in Vercel is set to localhost. Cloud deployments cannot reach localhost. Please set it to your Supabase PostgreSQL pooler URI and redeploy.';
    } else if (code === 'P2021' || msg.includes('does not exist')) {
      userFacingError =
        'Connected to Supabase, but the tables (users, outpasses, etc.) have not been created yet. Open /setup-db in your browser to initialize them in 1 click, or run "node scripts/setup-supabase.js" locally.';
    } else if (msg.includes('prepared statement') || msg.includes('42P05')) {
      userFacingError =
        'Supabase connection pooler requires ?pgbouncer=true. Please append ?pgbouncer=true to DATABASE_URL in Vercel Project Settings and redeploy.';
    } else if (code === 'P1000' || msg.includes('password authentication failed') || msg.includes('Tenant or user not found')) {
      userFacingError =
        'Supabase authentication failed. Please check your database password in DATABASE_URL. If your password has special characters like @, #, $, or %, URL-encode them (e.g. @ is %40).';
    } else if (code === 'P1001' || msg.includes("Can't reach database server") || msg.includes('connect')) {
      userFacingError =
        `Cannot reach database server (${code}): ${msg}. In Supabase, use the Connection Pooling URI (pooler.supabase.com port 6543) instead of direct connection.`;
    }

    return NextResponse.json(
      { error: userFacingError, code, details: msg },
      { status: 500 }
    );
  }
}

