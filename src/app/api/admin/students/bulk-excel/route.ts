import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import bcrypt from 'bcryptjs';
import {
  parseStudentExcelBuffer,
  generateTemporaryPassword,
  generateFailedRecordsWorkbook,
} from '@/lib/excel';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Super Admin access required' }, { status: 403 });
    }

    const contentType = request.headers.get('content-type') || '';
    let rawRows: any[] = [];
    let mode = 'validate';
    let providedValidRecords: any[] = [];

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file') as File;
      mode = (formData.get('mode') as string) || 'validate';

      if (!file) {
        return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      rawRows = parseStudentExcelBuffer(buffer);
    } else {
      const body = await request.json();
      mode = body.mode || 'validate';

      if (body.validRecords && Array.isArray(body.validRecords)) {
        providedValidRecords = body.validRecords;
      } else if (body.base64File) {
        const buffer = Buffer.from(body.base64File, 'base64');
        rawRows = parseStudentExcelBuffer(buffer);
      } else if (body.rows && Array.isArray(body.rows)) {
        rawRows = body.rows;
      }
    }

    // Preload reference entities for validation
    const [departments, hostels, courses, staffUsers, existingUsers, existingStudents] = await Promise.all([
      prisma.department.findMany(),
      prisma.hostel.findMany(),
      prisma.course.findMany(),
      prisma.user.findMany({
        where: { isDeleted: false, role: { in: ['MENTOR', 'HOD', 'DEAN', 'ASSISTANT_DIRECTOR'] } },
      }),
      prisma.user.findMany({ select: { username: true } }),
      prisma.student.findMany({ select: { registerNumber: true } }),
    ]);

    const existingUsernames = new Set(existingUsers.map((u) => u.username.toLowerCase()));
    const existingRegNos = new Set(existingStudents.map((s) => s.registerNumber.toLowerCase()));

    // MODE 1: VALIDATE AND RETURN PREVIEW
    if (mode === 'validate') {
      if (rawRows.length === 0) {
        return NextResponse.json(
          { error: 'Uploaded file is empty or could not be parsed. Please check the file structure.' },
          { status: 400 }
        );
      }

      const validRecords: any[] = [];
      const invalidRecords: any[] = [];
      const seenRegNosInFile = new Set<string>();
      let duplicateCount = 0;

      for (let i = 0; i < rawRows.length; i++) {
        const row = rawRows[i];
        const rowNumber = i + 2; // account for 1-based index and header row
        const errors: string[] = [];

        // Flexible field getter
        const getName = (k: string) => (row[k] !== undefined ? String(row[k]).trim() : '');

        const studentName = getName('Student Name') || getName('studentName') || getName('Name');
        const registerNumber = getName('Register Number') || getName('registerNumber') || getName('RegNo');
        const deptStr = getName('Department') || getName('department') || getName('DepartmentCode');
        const courseStr = getName('Course') || getName('course');
        const year = getName('Year') || getName('year') || 'I Year';
        const section = getName('Section') || getName('section') || 'A';
        const studentMobile = getName('Mobile Number') || getName('studentMobile') || getName('Mobile');
        const parentMobile = getName('Parent Mobile') || getName('parentMobile');
        const email = getName('Email') || getName('email');
        const hostelStr = getName('Hostel') || getName('hostel') || getName('HostelName');
        const block = getName('Block') || getName('block');
        const roomNumber = getName('Room Number') || getName('roomNumber') || '101';
        const mentorStr = getName('Mentor ID') || getName('mentorId') || getName('Mentor');
        const hodStr = getName('HOD ID') || getName('hodId') || getName('HOD');
        const deanStr = getName('Dean ID') || getName('deanId') || getName('Dean');

        // Required checks
        if (!studentName) errors.push('Student Name is required');
        if (!registerNumber) errors.push('Register Number is required');
        if (!deptStr) errors.push('Department is required');
        if (!hostelStr) errors.push('Hostel is required');
        if (!studentMobile) errors.push('Student Mobile Number is required');
        if (!parentMobile) errors.push('Parent Mobile Number is required');

        // Duplicate checks
        const regLower = registerNumber.toLowerCase();
        if (registerNumber) {
          if (seenRegNosInFile.has(regLower)) {
            errors.push(`Duplicate Register Number '${registerNumber}' within uploaded file`);
            duplicateCount++;
          } else if (existingRegNos.has(regLower) || existingUsernames.has(regLower)) {
            errors.push(`Register Number '${registerNumber}' already exists in university database`);
            duplicateCount++;
          } else {
            seenRegNosInFile.add(regLower);
          }
        }

        // Entity resolutions
        let resolvedDept = departments.find(
          (d) => d.code.toLowerCase() === deptStr.toLowerCase() || d.name.toLowerCase().includes(deptStr.toLowerCase())
        );
        if (deptStr && !resolvedDept) {
          errors.push(`Department '${deptStr}' not recognized`);
        }

        let resolvedHostel = hostels.find(
          (h) => h.name.toLowerCase().includes(hostelStr.toLowerCase())
        );
        if (hostelStr && !resolvedHostel) {
          errors.push(`Hostel '${hostelStr}' not recognized`);
        }

        // Course resolution (optional)
        let resolvedCourse = courses.find(
          (c) => c.code.toLowerCase() === courseStr.toLowerCase() || c.name.toLowerCase().includes(courseStr.toLowerCase())
        );
        if (!resolvedCourse && resolvedDept) {
          resolvedCourse = courses.find((c) => c.departmentId === resolvedDept?.id);
        }

        // Mentor resolution
        let resolvedMentor = staffUsers.find(
          (u) =>
            u.role === 'MENTOR' &&
            (u.username.toLowerCase() === mentorStr.toLowerCase() ||
              u.name.toLowerCase().includes(mentorStr.toLowerCase()) ||
              (u.staffId && u.staffId.toLowerCase() === mentorStr.toLowerCase()))
        );
        if (!resolvedMentor) {
          // Fallback to first mentor of dept or any mentor
          resolvedMentor =
            staffUsers.find((u) => u.role === 'MENTOR' && u.departmentId === resolvedDept?.id) ||
            staffUsers.find((u) => u.role === 'MENTOR');
        }

        // HOD resolution
        let resolvedHod = staffUsers.find(
          (u) =>
            u.role === 'HOD' &&
            (u.username.toLowerCase() === hodStr.toLowerCase() ||
              u.name.toLowerCase().includes(hodStr.toLowerCase()) ||
              (u.staffId && u.staffId.toLowerCase() === hodStr.toLowerCase()))
        );
        if (!resolvedHod) {
          resolvedHod =
            staffUsers.find((u) => u.role === 'HOD' && u.departmentId === resolvedDept?.id) ||
            staffUsers.find((u) => u.role === 'HOD');
        }

        // Dean resolution (optional)
        let resolvedDean = staffUsers.find(
          (u) =>
            (u.role === 'DEAN' || u.role === 'ASSISTANT_DIRECTOR') &&
            (u.username.toLowerCase() === deanStr.toLowerCase() ||
              u.name.toLowerCase().includes(deanStr.toLowerCase()) ||
              (u.staffId && u.staffId.toLowerCase() === deanStr.toLowerCase()))
        );
        if (!resolvedDean) {
          resolvedDean = staffUsers.find((u) => u.role === 'DEAN' || u.role === 'ASSISTANT_DIRECTOR');
        }

        if (errors.length > 0) {
          invalidRecords.push({
            rowNumber,
            data: row,
            errors,
          });
        } else {
          validRecords.push({
            studentName,
            registerNumber,
            departmentId: resolvedDept!.id,
            departmentCode: resolvedDept!.code,
            departmentName: resolvedDept!.name,
            courseId: resolvedCourse?.id || null,
            year,
            section,
            studentMobile,
            parentMobile,
            email: email || `${regLower}@dsuniversity.ac.in`,
            hostelId: resolvedHostel!.id,
            hostelName: resolvedHostel!.name,
            block: block || resolvedHostel!.block || '',
            roomNumber,
            mentorId: resolvedMentor?.id || staffUsers.find((u) => u.role === 'MENTOR')?.id,
            mentorName: resolvedMentor?.name || 'Assigned Mentor',
            hodId: resolvedHod?.id || staffUsers.find((u) => u.role === 'HOD')?.id,
            hodName: resolvedHod?.name || 'Department HOD',
            deanId: resolvedDean?.id || null,
            deanName: resolvedDean?.name || 'Dean / AD',
          });
        }
      }

      return NextResponse.json({
        summary: {
          total: rawRows.length,
          validCount: validRecords.length,
          invalidCount: invalidRecords.length,
          duplicateCount,
        },
        validRecords,
        invalidRecords,
      });
    }

    // MODE 2: COMMIT VALIDATED RECORDS TO DATABASE
    if (mode === 'commit') {
      const recordsToCommit = providedValidRecords.length > 0 ? providedValidRecords : [];

      if (recordsToCommit.length === 0) {
        return NextResponse.json({ error: 'No validated student records provided for commit' }, { status: 400 });
      }

      const generatedCredentials: {
        studentName: string;
        registerNumber: string;
        loginId: string;
        temporaryPassword: string;
        department: string;
        year: string;
        section: string;
      }[] = [];

      // Execute creation batch
      let createdCount = 0;

      for (const rec of recordsToCommit) {
        // Generate temporary password
        const tempPassword = generateTemporaryPassword();
        const passwordHash = await bcrypt.hash(tempPassword, 10);

        // Create User & Student in transaction
        await prisma.$transaction(async (tx) => {
          const newUser = await tx.user.create({
            data: {
              username: rec.registerNumber,
              email: rec.email || `${rec.registerNumber}@dsuniversity.ac.in`,
              passwordHash,
              role: 'STUDENT',
              name: rec.studentName,
              mobile: rec.studentMobile,
              isFirstLogin: true,
              isActive: true,
              departmentId: rec.departmentId,
              hostelId: rec.hostelId,
            },
          });

          await tx.student.create({
            data: {
              userId: newUser.id,
              registerNumber: rec.registerNumber,
              departmentId: rec.departmentId,
              courseId: rec.courseId || null,
              year: rec.year || 'I Year',
              section: rec.section || 'A',
              studentMobile: rec.studentMobile,
              parentMobile: rec.parentMobile,
              hostelId: rec.hostelId,
              block: rec.block || null,
              roomNumber: rec.roomNumber || '101',
              mentorId: rec.mentorId,
              hodId: rec.hodId,
              deanId: rec.deanId || null,
            },
          });
        });

        createdCount++;
        generatedCredentials.push({
          studentName: rec.studentName,
          registerNumber: rec.registerNumber,
          loginId: rec.registerNumber,
          temporaryPassword: tempPassword,
          department: rec.departmentCode || rec.departmentName || 'General',
          year: rec.year || 'I Year',
          section: rec.section || 'A',
        });
      }

      // Record Audit Log
      await prisma.auditLog.create({
        data: {
          userId: user.id,
          userName: user.name,
          userRole: user.role,
          action: 'BULK_IMPORT_STUDENTS',
          entityType: 'STUDENT',
          entityId: `BATCH_${Date.now()}`,
          details: `Super Admin successfully bulk-imported ${createdCount} student accounts via Excel/CSV. Login IDs and temporary passwords generated.`,
        },
      });

      return NextResponse.json({
        success: true,
        message: `Successfully provisioned ${createdCount} student accounts!`,
        createdCount,
        credentials: generatedCredentials,
      });
    }

    return NextResponse.json({ error: 'Invalid mode specified' }, { status: 400 });
  } catch (err: any) {
    console.error('Error in bulk Excel API:', err);
    return NextResponse.json({ error: 'Failed to process bulk student import' }, { status: 500 });
  }
}

