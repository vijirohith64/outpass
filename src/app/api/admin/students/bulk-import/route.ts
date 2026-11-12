import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser, hashPassword } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Super Admin required' }, { status: 403 });
    }

    const { csvData, studentsList } = await request.json();

    let itemsToProcess = studentsList || [];

    if (csvData && typeof csvData === 'string') {
      const lines = csvData.trim().split('\n');
      const headerLine = lines[0].split(',').map((h: string) => h.trim().toLowerCase());

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const cols = line.split(',').map((c: string) => c.trim().replace(/^"|"$/g, ''));

        if (cols.length >= 8) {
          itemsToProcess.push({
            name: cols[0],
            registerNumber: cols[1],
            departmentCode: cols[2],
            year: cols[3] || 'I Year',
            section: cols[4] || 'A',
            studentMobile: cols[5],
            parentMobile: cols[6],
            hostelName: cols[7],
            roomNumber: cols[8] || '101',
            mentorUsername: cols[9] || '',
            hodUsername: cols[10] || '',
            initialPassword: cols[11] || 'Password@123',
          });
        }
      }
    }

    if (itemsToProcess.length === 0) {
      return NextResponse.json(
        { error: 'No valid student records found to import' },
        { status: 400 }
      );
    }

    const departments = await prisma.department.findMany();
    const hostels = await prisma.hostel.findMany();
    const mentors = await prisma.user.findMany({ where: { role: 'MENTOR' } });
    const hods = await prisma.user.findMany({ where: { role: 'HOD' } });

    let createdCount = 0;
    let skippedCount = 0;
    const errors: string[] = [];

    for (const item of itemsToProcess) {
      const regNo = item.registerNumber?.trim();
      if (!regNo) {
        skippedCount++;
        continue;
      }

      // Check if user already exists
      const existing = await prisma.user.findUnique({ where: { username: regNo } });
      if (existing) {
        skippedCount++;
        continue;
      }

      // Resolve department
      const dept = departments.find(
        (d) =>
          d.code.toLowerCase() === item.departmentCode?.trim().toLowerCase() ||
          d.name.toLowerCase().includes(item.departmentCode?.trim().toLowerCase() || '')
      ) || departments[0];

      // Resolve hostel
      const host = hostels.find(
        (h) => h.name.toLowerCase().includes(item.hostelName?.trim().toLowerCase() || '')
      ) || hostels[0];

      // Resolve mentor
      const mentor = mentors.find(
        (m) =>
          m.username === item.mentorUsername?.trim() ||
          m.name.toLowerCase().includes(item.mentorUsername?.trim().toLowerCase() || '')
      ) || mentors[0];

      // Resolve HOD
      const hod = hods.find(
        (h) =>
          h.departmentId === dept?.id ||
          h.username === item.hodUsername?.trim()
      ) || hods[0];

      if (!dept || !host || !mentor || !hod) {
        errors.push(`Row ${regNo}: Missing prerequisite entities.`);
        skippedCount++;
        continue;
      }

      const defaultPwd = item.initialPassword?.trim() || 'Password@123';
      const passwordHash = await hashPassword(defaultPwd);

      await prisma.$transaction(async (tx) => {
        const newUser = await tx.user.create({
          data: {
            username: regNo,
            name: item.name?.trim() || `Student ${regNo}`,
            role: 'STUDENT',
            mobile: item.studentMobile?.trim() || null,
            passwordHash,
            isFirstLogin: true,
          },
        });

        await tx.student.create({
          data: {
            userId: newUser.id,
            registerNumber: regNo,
            departmentId: dept.id,
            year: item.year || 'I Year',
            section: item.section || 'A',
            studentMobile: item.studentMobile?.trim() || '+91 90000 00000',
            parentMobile: item.parentMobile?.trim() || '+91 90000 00000',
            hostelId: host.id,
            roomNumber: item.roomNumber?.trim() || '101',
            mentorId: mentor.id,
            hodId: hod.id,
            photoUrl: '/images/default-avatar.svg',
          },
        });
      });

      createdCount++;
    }

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: 'BULK_IMPORT_STUDENTS',
        entityType: 'STUDENT',
        details: `Imported ${createdCount} new student accounts. Skipped/Duplicates: ${skippedCount}.`,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Bulk import completed! Successfully created: ${createdCount} accounts. Skipped / Duplicates: ${skippedCount}.`,
      createdCount,
      skippedCount,
      errors,
    });
  } catch (err: any) {
    console.error('Error in bulk import:', err);
    return NextResponse.json({ error: 'Bulk import failed' }, { status: 500 });
  }
}

