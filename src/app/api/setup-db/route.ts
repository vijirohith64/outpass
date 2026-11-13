import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { MIGRATION_STATEMENTS } from '@/lib/migrationSql';
import seedData from '@/lib/seedDump.json';

export const dynamic = 'force-dynamic';
export const maxDuration = 60; // Allow up to 60s for serverless execution

export async function GET(request: NextRequest) {
  return handleSetup(request);
}

export async function POST(request: NextRequest) {
  return handleSetup(request);
}

async function handleSetup(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const secret = searchParams.get('secret');

    // Security check: require secret 'dsu2026' unless database has zero users
    let hasExistingUsers = false;
    try {
      const userCount = await prisma.user.count();
      if (userCount > 0) {
        hasExistingUsers = true;
      }
    } catch (e) {
      // Tables don't exist yet, which is expected
      hasExistingUsers = false;
    }

  if (hasExistingUsers && secret !== 'dsu2026') {
    return NextResponse.json(
      {
        success: false,
        error: 'Database is already initialized. Provide ?secret=dsu2026 to force re-run.',
      },
      { status: 403 }
    );
  }

  const results: {
    statementsExecuted: number;
    statementsSkipped: number;
    errors: string[];
    recordsSeeded: Record<string, number>;
  } = {
    statementsExecuted: 0,
    statementsSkipped: 0,
    errors: [],
    recordsSeeded: {},
  };

  // Step 1: Run DDL Statements (Tables, Indexes, Foreign Keys)
  for (const statement of MIGRATION_STATEMENTS) {
    try {
      await prisma.$executeRawUnsafe(statement);
      results.statementsExecuted++;
    } catch (err: any) {
      const msg = err?.message || String(err);
      if (
        msg.includes('already exists') ||
        msg.includes('duplicate key') ||
        msg.includes('P2010') ||
        msg.includes('42P07') || // table already exists
        msg.includes('42710') // index or constraint already exists
      ) {
        results.statementsSkipped++;
      } else {
        results.errors.push(msg.substring(0, 150));
      }
    }
  }

  // Step 2: Seed University Initial Data from seedDump
  try {
    // 1. Departments
    let deptsCreated = 0;
    for (const d of seedData.departments) {
      const existing = await prisma.department.findUnique({ where: { id: d.id } });
      if (!existing) {
        await prisma.department.create({
          data: {
            id: d.id,
            code: d.code,
            name: d.name,
            hodUserId: null,
            createdAt: new Date(d.createdAt),
            updatedAt: new Date(d.updatedAt),
          },
        });
        deptsCreated++;
      }
    }
    results.recordsSeeded.departments = deptsCreated;

    // 2. Hostels
    let hostelsCreated = 0;
    for (const h of seedData.hostels) {
      const existing = await prisma.hostel.findUnique({ where: { id: h.id } });
      if (!existing) {
        await prisma.hostel.create({
          data: {
            id: h.id,
            name: h.name,
            block: h.block,
            gender: h.gender,
            wardenId: null,
            createdAt: new Date(h.createdAt),
            updatedAt: new Date(h.updatedAt),
          },
        });
        hostelsCreated++;
      }
    }
    results.recordsSeeded.hostels = hostelsCreated;

    // 3. Courses
    let coursesCreated = 0;
    for (const c of seedData.courses) {
      const existing = await prisma.course.findUnique({ where: { id: c.id } });
      if (!existing) {
        await prisma.course.create({
          data: {
            id: c.id,
            code: c.code,
            name: c.name,
            departmentId: c.departmentId,
            createdAt: new Date(c.createdAt),
            updatedAt: new Date(c.updatedAt),
          },
        });
        coursesCreated++;
      }
    }
    results.recordsSeeded.courses = coursesCreated;

    // 4. Users
    let usersCreated = 0;
    for (const u of seedData.users) {
      const existing = await prisma.user.findFirst({
        where: {
          OR: [{ id: u.id }, { username: u.username }],
        },
      });
      if (!existing) {
        await prisma.user.create({
          data: {
            id: u.id,
            username: u.username,
            email: u.email,
            passwordHash: u.passwordHash,
            role: u.role,
            name: u.name,
            mobile: u.mobile,
            designation: u.designation,
            staffId: u.staffId,
            isFirstLogin: Boolean(u.isFirstLogin),
            isActive: Boolean(u.isActive),
            isDeleted: Boolean(u.isDeleted),
            departmentId: u.departmentId,
            hostelId: u.hostelId,
            gateName: u.gateName,
            lastLoginAt: u.lastLoginAt ? new Date(u.lastLoginAt) : null,
            createdAt: new Date(u.createdAt),
            updatedAt: new Date(u.updatedAt),
          },
        });
        usersCreated++;
      }
    }
    results.recordsSeeded.users = usersCreated;

    // Re-link wardenId on Hostels
    for (const h of seedData.hostels) {
      if (h.wardenId) {
        try {
          await prisma.hostel.update({
            where: { id: h.id },
            data: { wardenId: h.wardenId },
          });
        } catch (_) {}
      }
    }

    // 5. Rooms
    let roomsCreated = 0;
    for (const r of seedData.rooms) {
      const existing = await prisma.room.findUnique({ where: { id: r.id } });
      if (!existing) {
        await prisma.room.create({
          data: {
            id: r.id,
            hostelId: r.hostelId,
            block: r.block,
            roomNumber: r.roomNumber,
            capacity: r.capacity,
            occupied: r.occupied,
            createdAt: new Date(r.createdAt),
            updatedAt: new Date(r.updatedAt),
          },
        });
        roomsCreated++;
      }
    }
    results.recordsSeeded.rooms = roomsCreated;

    // 6. Students
    let studentsCreated = 0;
    for (const s of seedData.students) {
      const existing = await prisma.student.findUnique({ where: { id: s.id } });
      if (!existing) {
        await prisma.student.create({
          data: {
            id: s.id,
            userId: s.userId,
            registerNumber: s.registerNumber,
            departmentId: s.departmentId,
            courseId: s.courseId,
            year: s.year,
            section: s.section,
            studentMobile: s.studentMobile,
            parentMobile: s.parentMobile,
            hostelId: s.hostelId,
            block: s.block,
            roomNumber: s.roomNumber,
            mentorId: s.mentorId,
            hodId: s.hodId,
            deanId: s.deanId,
            photoUrl: s.photoUrl,
            isDeleted: Boolean(s.isDeleted),
            createdAt: new Date(s.createdAt),
            updatedAt: new Date(s.updatedAt),
          },
        });
        studentsCreated++;
      }
    }
    results.recordsSeeded.students = studentsCreated;

    // 7. System Settings
    if (seedData.systemSettings && Array.isArray(seedData.systemSettings)) {
      for (const st of seedData.systemSettings) {
        await prisma.systemSetting.upsert({
          where: { key: st.key },
          update: { value: st.value },
          create: {
            key: st.key,
            value: st.value,
            description: st.description,
          },
        });
      }
      results.recordsSeeded.systemSettings = seedData.systemSettings.length;
    }
  } catch (seedErr: any) {
    results.errors.push(`Seeding error: ${seedErr.message}`);
  }

  const finalUserCount = await prisma.user.count().catch(() => 0);

  return NextResponse.json({
    success: true,
    message: 'Supabase PostgreSQL database initialized successfully!',
    totalUsersInDatabase: finalUserCount,
    executionSummary: results,
    sampleLogins: [
      { role: 'Super Admin', username: 'admin', password: 'Password@123' },
      { role: 'Mentor', username: 'mentor.cse1', password: 'Password@123' },
      { role: 'HOD', username: 'hod.cse', password: 'Password@123' },
      { role: 'Dean / AD', username: 'dean.et', password: 'Password@123' },
      { role: 'Warden', username: 'warden.boys', password: 'Password@123' },
      { role: 'Watchman', username: 'watchman.gate1', password: 'Password@123' },
      { role: 'Student', username: '920421104001', password: 'Password@123' },
    ],
  });
  } catch (fatalErr: any) {
    console.error('Fatal setup error:', fatalErr);
    return NextResponse.json(
      {
        success: false,
        error: fatalErr?.message || 'Database initialization encountered an unexpected error.',
        hint: 'Please copy the complete SQL and run it in the Supabase Dashboard -> SQL Editor.',
      },
      { status: 500 }
    );
  }
}

