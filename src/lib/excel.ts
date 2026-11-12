import * as XLSX from 'xlsx';

// 1. Expected Column Names
export const STUDENT_EXCEL_COLUMNS = [
  'Student Name',
  'Register Number',
  'Department',
  'Course',
  'Year',
  'Section',
  'Mobile Number',
  'Parent Mobile',
  'Email',
  'Hostel',
  'Block',
  'Room Number',
  'Mentor ID',
  'HOD ID',
  'Dean ID',
];

// Helper to generate a strong, unique temporary password
export function generateTemporaryPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  const symbols = '@#$!';
  let randomPart = '';
  for (let i = 0; i < 6; i++) {
    randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  const symbol = symbols.charAt(Math.floor(Math.random() * symbols.length));
  return `DSU${symbol}${randomPart}`;
}

// 2. Generate Official Student Excel (.xlsx) Template
export function generateStudentTemplateBuffer(): Buffer {
  const sampleData = [
    {
      'Student Name': 'ARUN KUMAR S',
      'Register Number': '920421104051',
      'Department': 'CSE',
      'Course': 'BTECH-CSE',
      'Year': 'III Year',
      'Section': 'A',
      'Mobile Number': '9840123456',
      'Parent Mobile': '9444187654',
      'Email': 'arunkumar.s@dsuniversity.ac.in',
      'Hostel': 'Cauvery Boys Hostel',
      'Block': 'Block A',
      'Room Number': '104',
      'Mentor ID': 'mentor1',
      'HOD ID': 'hod_cse',
      'Dean ID': 'ad_office',
    },
    {
      'Student Name': 'KAVITHA M',
      'Register Number': '920421104052',
      'Department': 'ECE',
      'Course': 'BTECH-ECE',
      'Year': 'II Year',
      'Section': 'B',
      'Mobile Number': '9840234567',
      'Parent Mobile': '9444287655',
      'Email': 'kavitha.m@dsuniversity.ac.in',
      'Hostel': 'Bhavani Girls Hostel',
      'Block': 'Rose Block',
      'Room Number': '208',
      'Mentor ID': 'mentor2',
      'HOD ID': 'hod_cse',
      'Dean ID': 'ad_office',
    },
  ];

  const ws = XLSX.utils.json_to_sheet(sampleData, { header: STUDENT_EXCEL_COLUMNS });

  // Set column widths
  ws['!cols'] = [
    { wch: 22 }, // Student Name
    { wch: 18 }, // Register Number
    { wch: 14 }, // Department
    { wch: 16 }, // Course
    { wch: 12 }, // Year
    { wch: 10 }, // Section
    { wch: 16 }, // Mobile Number
    { wch: 16 }, // Parent Mobile
    { wch: 28 }, // Email
    { wch: 22 }, // Hostel
    { wch: 14 }, // Block
    { wch: 14 }, // Room Number
    { wch: 14 }, // Mentor ID
    { wch: 14 }, // HOD ID
    { wch: 14 }, // Dean ID
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Student_Import_Template');

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

// 3. Parse Uploaded Excel (.xlsx) or CSV Buffer into raw rows
export function parseStudentExcelBuffer(buffer: Buffer): any[] {
  const wb = XLSX.read(buffer, { type: 'buffer' });
  const firstSheetName = wb.SheetNames[0];
  const ws = wb.Sheets[firstSheetName];
  if (!ws) return [];

  // Convert to JSON array of objects with raw headers
  const rawRows: any[] = XLSX.utils.sheet_to_json(ws, { defval: '' });
  return rawRows;
}

// 4. Generate Student Credentials Excel (.xlsx) File
export function generateStudentCredentialsWorkbook(
  credentials: {
    studentName: string;
    registerNumber: string;
    loginId: string;
    temporaryPassword: string;
    department: string;
    year?: string;
    section?: string;
  }[],
  groupByDepartment: boolean = false
): Buffer {
  const wb = XLSX.utils.book_new();

  if (groupByDepartment) {
    // Group by department name or code
    const depts = Array.from(new Set(credentials.map((c) => c.department || 'General')));
    for (const dept of depts) {
      const deptRows = credentials
        .filter((c) => (c.department || 'General') === dept)
        .map((c) => ({
          'Student Name': c.studentName,
          'Register Number': c.registerNumber,
          'Login ID': c.loginId,
          'Temporary Password': c.temporaryPassword,
          'Department': c.department,
          'Year': c.year || '—',
          'Section': c.section || '—',
        }));

      const ws = XLSX.utils.json_to_sheet(deptRows);
      ws['!cols'] = [
        { wch: 24 },
        { wch: 18 },
        { wch: 18 },
        { wch: 22 },
        { wch: 16 },
        { wch: 12 },
        { wch: 10 },
      ];
      // Sheet name length limit in Excel is 31 chars
      const sheetName = dept.slice(0, 30).replace(/[:\\\/\?\*\[\]]/g, '');
      XLSX.utils.book_append_sheet(wb, ws, sheetName);
    }
  } else {
    const rows = credentials.map((c) => ({
      'Student Name': c.studentName,
      'Register Number': c.registerNumber,
      'Login ID': c.loginId,
      'Temporary Password': c.temporaryPassword,
      'Department': c.department,
      'Year': c.year || '—',
      'Section': c.section || '—',
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    ws['!cols'] = [
      { wch: 24 },
      { wch: 18 },
      { wch: 18 },
      { wch: 22 },
      { wch: 16 },
      { wch: 12 },
      { wch: 10 },
    ];
    XLSX.utils.book_append_sheet(wb, ws, 'All_Student_Credentials');
  }

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

// 5. Generate Failed Records Excel (.xlsx) with Error Reasons
export function generateFailedRecordsWorkbook(
  failedRecords: {
    rowNumber: number;
    data: any;
    errors: string[];
  }[]
): Buffer {
  const wb = XLSX.utils.book_new();

  const rows = failedRecords.map((item) => ({
    'Row #': item.rowNumber,
    'Validation Errors': item.errors.join('; '),
    'Student Name': item.data['Student Name'] || item.data['studentName'] || '',
    'Register Number': item.data['Register Number'] || item.data['registerNumber'] || '',
    'Department': item.data['Department'] || item.data['department'] || '',
    'Course': item.data['Course'] || item.data['course'] || '',
    'Year': item.data['Year'] || item.data['year'] || '',
    'Section': item.data['Section'] || item.data['section'] || '',
    'Mobile Number': item.data['Mobile Number'] || item.data['studentMobile'] || '',
    'Parent Mobile': item.data['Parent Mobile'] || item.data['parentMobile'] || '',
    'Email': item.data['Email'] || item.data['email'] || '',
    'Hostel': item.data['Hostel'] || item.data['hostel'] || '',
    'Block': item.data['Block'] || item.data['block'] || '',
    'Room Number': item.data['Room Number'] || item.data['roomNumber'] || '',
    'Mentor ID': item.data['Mentor ID'] || item.data['mentorId'] || '',
    'HOD ID': item.data['HOD ID'] || item.data['hodId'] || '',
    'Dean ID': item.data['Dean ID'] || item.data['deanId'] || '',
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [
    { wch: 8 },
    { wch: 35 },
    { wch: 22 },
    { wch: 18 },
    { wch: 14 },
    { wch: 14 },
    { wch: 10 },
    { wch: 10 },
    { wch: 16 },
    { wch: 16 },
    { wch: 24 },
    { wch: 20 },
    { wch: 12 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 },
  ];

  XLSX.utils.book_append_sheet(wb, ws, 'Failed_Records');
  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

// 6. Generate Staff Credentials Excel (.xlsx)
export function generateStaffCredentialsWorkbook(
  staffList: {
    staffName: string;
    role: string;
    staffId: string;
    loginId: string;
    temporaryPassword: string;
    assignment: string;
  }[]
): Buffer {
  const wb = XLSX.utils.book_new();

  const rows = staffList.map((s) => ({
    'Staff Name': s.staffName,
    'Role': s.role,
    'Staff ID': s.staffId,
    'Login ID': s.loginId,
    'Temporary Password': s.temporaryPassword,
    'Assignment (Dept / Hostel / Gate)': s.assignment,
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [
    { wch: 24 },
    { wch: 18 },
    { wch: 16 },
    { wch: 18 },
    { wch: 22 },
    { wch: 32 },
  ];

  XLSX.utils.book_append_sheet(wb, ws, 'Staff_Credentials');
  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

