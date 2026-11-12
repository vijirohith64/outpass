import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { generateStudentTemplateBuffer } from '@/lib/excel';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Super Admin access required' }, { status: 403 });
    }

    const buffer = generateStudentTemplateBuffer();

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': 'attachment; filename="DSU_Student_Bulk_Import_Template.xlsx"',
      },
    });
  } catch (err: any) {
    console.error('Error generating template:', err);
    return NextResponse.json({ error: 'Failed to generate Excel template' }, { status: 500 });
  }
}

