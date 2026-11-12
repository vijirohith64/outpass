import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { generateStudentCredentialsWorkbook, generateFailedRecordsWorkbook } from '@/lib/excel';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Super Admin access required' }, { status: 403 });
    }

    const body = await request.json();
    const {
      credentials,
      failedRecords,
      groupByDepartment = false,
      departmentFilter,
      yearFilter,
      sectionFilter,
    } = body;

    // If downloading failed records workbook
    if (failedRecords && Array.isArray(failedRecords) && failedRecords.length > 0) {
      const buffer = generateFailedRecordsWorkbook(failedRecords);
      return new NextResponse(new Uint8Array(buffer), {
        status: 200,
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': 'attachment; filename="DSU_Failed_Student_Imports.xlsx"',
        },
      });
    }

    // Process credentials list
    let listToExport: any[] = [];

    if (credentials && Array.isArray(credentials) && credentials.length > 0) {
      listToExport = credentials;
    } else {
      // Export existing student directory with login IDs
      const dbStudents = await prisma.student.findMany({
        where: { isDeleted: false },
        include: { user: true, department: true },
      });

      listToExport = dbStudents.map((s) => ({
        studentName: s.user.name,
        registerNumber: s.registerNumber,
        loginId: s.registerNumber,
        temporaryPassword: '[ENCRYPTED IN DATABASE]',
        department: s.department.code,
        year: s.year,
        section: s.section,
      }));
    }

    // Apply filters
    if (departmentFilter && departmentFilter !== 'ALL') {
      listToExport = listToExport.filter((c) => c.department === departmentFilter);
    }
    if (yearFilter && yearFilter !== 'ALL') {
      listToExport = listToExport.filter((c) => c.year === yearFilter);
    }
    if (sectionFilter && sectionFilter !== 'ALL') {
      listToExport = listToExport.filter((c) => c.section === sectionFilter);
    }

    const buffer = generateStudentCredentialsWorkbook(listToExport, groupByDepartment);

    // Record audit log
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: 'EXPORT_STUDENT_CREDENTIALS',
        entityType: 'STUDENT',
        entityId: 'CREDENTIAL_EXPORT',
        details: `Super Admin exported credentials for ${listToExport.length} students (Group by Dept: ${groupByDepartment}).`,
      },
    });

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="DSU_Student_Credentials_${new Date().toISOString().slice(0, 10)}.xlsx"`,
      },
    });
  } catch (err: any) {
    console.error('Error exporting credentials:', err);
    return NextResponse.json({ error: 'Failed to generate credentials export' }, { status: 500 });
  }
}

