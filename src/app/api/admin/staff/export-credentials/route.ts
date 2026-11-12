import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { generateStaffCredentialsWorkbook } from '@/lib/excel';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Super Admin access required' }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const { roleFilter = 'ALL', credentials } = body;

    let staffList: any[] = [];

    if (credentials && Array.isArray(credentials) && credentials.length > 0) {
      staffList = credentials;
      if (roleFilter !== 'ALL') {
        staffList = staffList.filter((s) => s.role === roleFilter);
      }
    } else {
      // Query from database
      const dbUsers = await prisma.user.findMany({
        where: {
          isDeleted: false,
          role: roleFilter === 'ALL'
            ? { in: ['MENTOR', 'HOD', 'DEAN', 'ASSISTANT_DIRECTOR', 'WARDEN', 'WATCHMAN'] }
            : roleFilter,
        },
        include: {
          department: true,
          hostel: true,
        },
        orderBy: { name: 'asc' },
      });

      staffList = dbUsers.map((u) => {
        let assignment = 'University Wide';
        if (u.department) assignment = `Dept: ${u.department.name} (${u.department.code})`;
        else if (u.hostel) assignment = `Hostel: ${u.hostel.name}`;
        else if (u.gateName) assignment = `Gate: ${u.gateName}`;

        return {
          staffName: u.name,
          role: u.role,
          staffId: u.staffId || u.username,
          loginId: u.username,
          temporaryPassword: '[ENCRYPTED IN DATABASE]',
          assignment,
        };
      });
    }

    const buffer = generateStaffCredentialsWorkbook(staffList);

    // Record audit log
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        action: 'EXPORT_STAFF_CREDENTIALS',
        entityType: 'USER',
        entityId: 'STAFF_CREDENTIAL_EXPORT',
        details: `Super Admin exported credentials for ${staffList.length} staff members (Filter: ${roleFilter}).`,
      },
    });

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="DSU_Staff_Credentials_${roleFilter}_${new Date().toISOString().slice(0, 10)}.xlsx"`,
      },
    });
  } catch (err: any) {
    console.error('Error exporting staff credentials:', err);
    return NextResponse.json({ error: 'Failed to export staff credentials' }, { status: 500 });
  }
}

