const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const QRCode = require('qrcode');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding DSU Digital Outpass Database...');

  // Clean old data if any
  await prisma.auditLog.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.returnRecord.deleteMany({});
  await prisma.exitRecord.deleteMany({});
  await prisma.outpassQrCode.deleteMany({});
  await prisma.outpassApproval.deleteMany({});
  await prisma.outpassRequest.deleteMany({});
  await prisma.student.deleteMany({});
  await prisma.room.deleteMany({});
  await prisma.hostel.deleteMany({});
  await prisma.course.deleteMany({});
  await prisma.department.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.systemSetting.deleteMany({});

  const defaultPassword = await bcrypt.hash('Password@123', 10);

  // 1. Departments
  const deptCSE = await prisma.department.create({
    data: {
      code: 'CSE',
      name: 'Computer Science & Engineering',
    },
  });

  const deptECE = await prisma.department.create({
    data: {
      code: 'ECE',
      name: 'Electronics & Communication Engineering',
    },
  });

  const deptMECH = await prisma.department.create({
    data: {
      code: 'MECH',
      name: 'Mechanical Engineering',
    },
  });

  // 2. Courses
  const courseBTechCSE = await prisma.course.create({
    data: {
      code: 'BTECH-CSE',
      name: 'Bachelor of Technology in Computer Science & Engineering',
      departmentId: deptCSE.id,
    },
  });

  const courseBTechECE = await prisma.course.create({
    data: {
      code: 'BTECH-ECE',
      name: 'Bachelor of Technology in Electronics & Communication',
      departmentId: deptECE.id,
    },
  });

  // 3. Hostels
  const hostelCauvery = await prisma.hostel.create({
    data: {
      name: 'Cauvery Boys Hostel',
      block: 'Block A & B',
      gender: 'MALE',
    },
  });

  const hostelBhavani = await prisma.hostel.create({
    data: {
      name: 'Bhavani Girls Hostel',
      block: 'Block Rose & Jasmine',
      gender: 'FEMALE',
    },
  });

  // Rooms
  const roomsData = [
    { hostelId: hostelCauvery.id, block: 'A', roomNumber: '101', capacity: 4, occupied: 3 },
    { hostelId: hostelCauvery.id, block: 'A', roomNumber: '108-A', capacity: 4, occupied: 4 },
    { hostelId: hostelCauvery.id, block: 'B', roomNumber: '304-B', capacity: 3, occupied: 2 },
    { hostelId: hostelBhavani.id, block: 'Rose', roomNumber: '215-A', capacity: 3, occupied: 3 },
    { hostelId: hostelBhavani.id, block: 'Rose', roomNumber: '218', capacity: 3, occupied: 1 },
    { hostelId: hostelBhavani.id, block: 'Jasmine', roomNumber: '310', capacity: 4, occupied: 2 },
  ];
  for (const r of roomsData) {
    await prisma.room.create({ data: r });
  }

  // 4. Staff Users

  // Super Admin
  const adminUser = await prisma.user.create({
    data: {
      username: 'admin',
      email: 'admin@dsuniversity.ac.in',
      passwordHash: defaultPassword,
      role: 'SUPER_ADMIN',
      name: 'Dr. K. Ramasamy',
      designation: 'Registrar & Chief Administrator',
      mobile: '+91 94431 00001',
      isFirstLogin: false,
    },
  });

  // Assistant Director (AD)
  const adUser = await prisma.user.create({
    data: {
      username: 'ad.admin',
      email: 'ad.studentaffairs@dsuniversity.ac.in',
      passwordHash: defaultPassword,
      role: 'ASSISTANT_DIRECTOR',
      name: 'Dr. S. Sundararajan',
      designation: 'Assistant Director - Academic & Student Affairs',
      mobile: '+91 94431 00002',
      isFirstLogin: false,
    },
  });

  // HOD CSE
  const hodCSEUser = await prisma.user.create({
    data: {
      username: 'hod.cse',
      email: 'hod.cse@dsuniversity.ac.in',
      passwordHash: defaultPassword,
      role: 'HOD',
      name: 'Dr. R. Kavitha',
      designation: 'Head of Department - CSE',
      departmentId: deptCSE.id,
      mobile: '+91 94431 00003',
      isFirstLogin: false,
    },
  });
  await prisma.department.update({
    where: { id: deptCSE.id },
    data: { hodUserId: hodCSEUser.id },
  });

  // HOD ECE
  const hodECEUser = await prisma.user.create({
    data: {
      username: 'hod.ece',
      email: 'hod.ece@dsuniversity.ac.in',
      passwordHash: defaultPassword,
      role: 'HOD',
      name: 'Dr. P. Manickam',
      designation: 'Head of Department - ECE',
      departmentId: deptECE.id,
      mobile: '+91 94431 00004',
      isFirstLogin: false,
    },
  });

  // Faculty Mentors
  const mentor1User = await prisma.user.create({
    data: {
      username: 'mentor.cse1',
      email: 'vijayanand.cse@dsuniversity.ac.in',
      passwordHash: defaultPassword,
      role: 'MENTOR',
      name: 'Prof. M. Vijay Anand',
      designation: 'Assistant Professor & Faculty Mentor (CSE)',
      departmentId: deptCSE.id,
      mobile: '+91 94431 00005',
      isFirstLogin: false,
    },
  });

  const mentor2User = await prisma.user.create({
    data: {
      username: 'mentor.cse2',
      email: 'deepa.cse@dsuniversity.ac.in',
      passwordHash: defaultPassword,
      role: 'MENTOR',
      name: 'Prof. S. Deepa',
      designation: 'Assistant Professor & Faculty Mentor (CSE)',
      departmentId: deptCSE.id,
      mobile: '+91 94431 00006',
      isFirstLogin: false,
    },
  });

  // Wardens
  const wardenCauveryUser = await prisma.user.create({
    data: {
      username: 'warden.cauvery',
      email: 'warden.cauvery@dsuniversity.ac.in',
      passwordHash: defaultPassword,
      role: 'WARDEN',
      name: 'Mr. K. Arulmurugan',
      designation: 'Chief Hostel Warden - Cauvery Boys Hostel',
      hostelId: hostelCauvery.id,
      mobile: '+91 94431 00007',
      isFirstLogin: false,
    },
  });
  await prisma.hostel.update({
    where: { id: hostelCauvery.id },
    data: { wardenId: wardenCauveryUser.id },
  });

  const wardenBhavaniUser = await prisma.user.create({
    data: {
      username: 'warden.bhavani',
      email: 'warden.bhavani@dsuniversity.ac.in',
      passwordHash: defaultPassword,
      role: 'WARDEN',
      name: 'Mrs. T. Shanthi',
      designation: 'Resident Hostel Warden - Bhavani Girls Hostel',
      hostelId: hostelBhavani.id,
      mobile: '+91 94431 00008',
      isFirstLogin: false,
    },
  });
  await prisma.hostel.update({
    where: { id: hostelBhavani.id },
    data: { wardenId: wardenBhavaniUser.id },
  });

  // Watchmen / Security Guards
  const watchman1User = await prisma.user.create({
    data: {
      username: 'watchman.gate1',
      email: 'security.gate1@dsuniversity.ac.in',
      passwordHash: defaultPassword,
      role: 'WATCHMAN',
      name: 'S. Palanivel',
      designation: 'Head Security Guard',
      gateName: 'Main Gate 1 (North Gate)',
      mobile: '+91 94431 00009',
      isFirstLogin: false,
    },
  });

  const watchman2User = await prisma.user.create({
    data: {
      username: 'watchman.gate2',
      email: 'security.gate2@dsuniversity.ac.in',
      passwordHash: defaultPassword,
      role: 'WATCHMAN',
      name: 'M. Karuppusamy',
      designation: 'Campus Security Officer',
      gateName: 'South Gate 2',
      mobile: '+91 94431 00010',
      isFirstLogin: false,
    },
  });

  // 5. Students Setup
  // Student 1: Arun Kumar (Has READY FOR EXIT outpass with QR)
  const student1User = await prisma.user.create({
    data: {
      username: '920421104001',
      email: 'arunkumar.s@dsuniversity.ac.in',
      passwordHash: defaultPassword,
      role: 'STUDENT',
      name: 'ARUN KUMAR S',
      mobile: '+91 98401 23456',
      isFirstLogin: false,
    },
  });

  const student1 = await prisma.student.create({
    data: {
      userId: student1User.id,
      registerNumber: '920421104001',
      departmentId: deptCSE.id,
      courseId: courseBTechCSE.id,
      year: 'III Year',
      section: 'A',
      studentMobile: '+91 98401 23456',
      parentMobile: '+91 94441 87654',
      hostelId: hostelCauvery.id,
      roomNumber: '304-B',
      mentorId: mentor1User.id,
      hodId: hodCSEUser.id,
    },
  });

  // Student 2: Priya Dharshini (Currently OUTSIDE CAMPUS)
  const student2User = await prisma.user.create({
    data: {
      username: '920421104042',
      email: 'priyadharshini.r@dsuniversity.ac.in',
      passwordHash: defaultPassword,
      role: 'STUDENT',
      name: 'PRIYA DHARSHINI R',
      mobile: '+91 98402 34567',
      isFirstLogin: false,
    },
  });

  const student2 = await prisma.student.create({
    data: {
      userId: student2User.id,
      registerNumber: '920421104042',
      departmentId: deptCSE.id,
      courseId: courseBTechCSE.id,
      year: 'III Year',
      section: 'B',
      studentMobile: '+91 98402 34567',
      parentMobile: '+91 94442 87655',
      hostelId: hostelBhavani.id,
      roomNumber: '215-A',
      mentorId: mentor1User.id,
      hodId: hodCSEUser.id,
    },
  });

  // Student 3: Vishnu Vardhan (Pending Mentor Approval)
  const student3User = await prisma.user.create({
    data: {
      username: '920421104088',
      email: 'vishnuvardhan.k@dsuniversity.ac.in',
      passwordHash: defaultPassword,
      role: 'STUDENT',
      name: 'VISHNU VARDHAN K',
      mobile: '+91 98403 45678',
      isFirstLogin: false,
    },
  });

  const student3 = await prisma.student.create({
    data: {
      userId: student3User.id,
      registerNumber: '920421104088',
      departmentId: deptCSE.id,
      courseId: courseBTechCSE.id,
      year: 'II Year',
      section: 'A',
      studentMobile: '+91 98403 45678',
      parentMobile: '+91 94443 87656',
      hostelId: hostelCauvery.id,
      roomNumber: '108-A',
      mentorId: mentor1User.id,
      hodId: hodCSEUser.id,
    },
  });

  // Student 4: Divya Bharathi (Pending HOD Approval)
  const student4User = await prisma.user.create({
    data: {
      username: '920421104015',
      email: 'divyabharathi.m@dsuniversity.ac.in',
      passwordHash: defaultPassword,
      role: 'STUDENT',
      name: 'DIVYA BHARATHI M',
      mobile: '+91 98404 56789',
      isFirstLogin: false,
    },
  });

  const student4 = await prisma.student.create({
    data: {
      userId: student4User.id,
      registerNumber: '920421104015',
      departmentId: deptCSE.id,
      courseId: courseBTechCSE.id,
      year: 'IV Year',
      section: 'A',
      studentMobile: '+91 98404 56789',
      parentMobile: '+91 94444 87657',
      hostelId: hostelBhavani.id,
      roomNumber: '218',
      mentorId: mentor1User.id,
      hodId: hodCSEUser.id,
    },
  });

  // Student 5: Karthik Raja (Pending AD Approval)
  const student5User = await prisma.user.create({
    data: {
      username: '920421104099',
      email: 'karthikraja.n@dsuniversity.ac.in',
      passwordHash: defaultPassword,
      role: 'STUDENT',
      name: 'KARTHIK RAJA N',
      mobile: '+91 98405 67890',
      isFirstLogin: false,
    },
  });

  const student5 = await prisma.student.create({
    data: {
      userId: student5User.id,
      registerNumber: '920421104099',
      departmentId: deptCSE.id,
      courseId: courseBTechCSE.id,
      year: 'III Year',
      section: 'A',
      studentMobile: '+91 98405 67890',
      parentMobile: '+91 94445 87658',
      hostelId: hostelCauvery.id,
      roomNumber: '101',
      mentorId: mentor1User.id,
      hodId: hodCSEUser.id,
    },
  });

  // Student 6: Harish Kumar (Pending Warden Verification)
  const student6User = await prisma.user.create({
    data: {
      username: '920421104033',
      email: 'harishkumar.v@dsuniversity.ac.in',
      passwordHash: defaultPassword,
      role: 'STUDENT',
      name: 'HARISH KUMAR V',
      mobile: '+91 98406 78901',
      isFirstLogin: false,
    },
  });

  const student6 = await prisma.student.create({
    data: {
      userId: student6User.id,
      registerNumber: '920421104033',
      departmentId: deptCSE.id,
      courseId: courseBTechCSE.id,
      year: 'II Year',
      section: 'B',
      studentMobile: '+91 98406 78901',
      parentMobile: '+91 94446 87659',
      hostelId: hostelCauvery.id,
      roomNumber: '101',
      mentorId: mentor1User.id,
      hodId: hodCSEUser.id,
    },
  });

  // Student 7: Sneha Latha (Already Returned - Complete Record)
  const student7User = await prisma.user.create({
    data: {
      username: '920421104077',
      email: 'snehalatha.g@dsuniversity.ac.in',
      passwordHash: defaultPassword,
      role: 'STUDENT',
      name: 'SNEHA LATHA G',
      mobile: '+91 98407 89012',
      isFirstLogin: false,
    },
  });

  const student7 = await prisma.student.create({
    data: {
      userId: student7User.id,
      registerNumber: '920421104077',
      departmentId: deptCSE.id,
      courseId: courseBTechCSE.id,
      year: 'IV Year',
      section: 'B',
      studentMobile: '+91 98407 89012',
      parentMobile: '+91 94447 87660',
      hostelId: hostelBhavani.id,
      roomNumber: '310',
      mentorId: mentor1User.id,
      hodId: hodCSEUser.id,
    },
  });

  // 6. Outpass Requests across all states

  // Helper function to generate QR data URL
  const generateQR = async (text) => {
    return await QRCode.toDataURL(text, {
      errorCorrectionLevel: 'H',
      margin: 2,
      width: 256,
      color: {
        dark: '#4A151B',
        light: '#FFFFFF',
      },
    });
  };

  // OUTPASS 1: Ready For Exit (Arun Kumar)
  const token1 = 'DSU_SEC_7F9E82A1B04C_001';
  const qr1DataUrl = await generateQR(`DSU-VERIFY:${token1}:920421104001:DSU-OP-2026-0001`);
  const op1 = await prisma.outpassRequest.create({
    data: {
      requestNumber: 'DSU-OP-2026-0001',
      studentId: student1.id,
      reason: 'Attending National Level Hackathon at IIT Madras',
      destination: 'Chennai, Tamil Nadu',
      departureDate: '2026-11-08',
      departureTime: '06:00',
      returnDate: '2026-11-10',
      returnTime: '20:00',
      parentMobile: '+91 94441 87654',
      emergencyContact: '+91 98401 23456',
      status: 'READY_FOR_EXIT',
      currentStage: 'GATE',
      approvals: {
        create: [
          {
            stage: 'MENTOR',
            approverId: mentor1User.id,
            approverName: mentor1User.name,
            approverRole: 'MENTOR',
            status: 'APPROVED',
            remarks: 'Verified student event registration & parent permission telephonically.',
            timestamp: new Date(Date.now() - 48 * 3600 * 1000),
          },
          {
            stage: 'HOD',
            approverId: hodCSEUser.id,
            approverName: hodCSEUser.name,
            approverRole: 'HOD',
            status: 'APPROVED',
            remarks: 'Recommended. Represents university coding team.',
            timestamp: new Date(Date.now() - 36 * 3600 * 1000),
          },
          {
            stage: 'ASSISTANT_DIRECTOR',
            approverId: adUser.id,
            approverName: adUser.name,
            approverRole: 'ASSISTANT_DIRECTOR',
            status: 'APPROVED',
            remarks: 'Academic travel sanctioned.',
            timestamp: new Date(Date.now() - 24 * 3600 * 1000),
          },
          {
            stage: 'WARDEN',
            approverId: wardenCauveryUser.id,
            approverName: wardenCauveryUser.name,
            approverRole: 'WARDEN',
            status: 'APPROVED',
            remarks: 'Hostel outpass issued. Student verified and parent acknowledged.',
            timestamp: new Date(Date.now() - 12 * 3600 * 1000),
          },
        ],
      },
      qrCode: {
        create: {
          qrPayload: token1,
          qrCodeDataUrl: qr1DataUrl,
          expiresAt: new Date(Date.now() + 72 * 3600 * 1000),
          isValid: true,
        },
      },
    },
  });

  // OUTPASS 2: Currently OUTSIDE CAMPUS (Priya Dharshini)
  const token2 = 'DSU_SEC_3D4E72F9A01C_002';
  const qr2DataUrl = await generateQR(`DSU-VERIFY:${token2}:920421104042:DSU-OP-2026-0002`);
  const op2 = await prisma.outpassRequest.create({
    data: {
      requestNumber: 'DSU-OP-2026-0002',
      studentId: student2.id,
      reason: 'Sister Wedding Ceremony in Trichy',
      destination: 'Tiruchirappalli, Tamil Nadu',
      departureDate: '2026-11-07',
      departureTime: '10:00',
      returnDate: '2026-11-09',
      returnTime: '18:00',
      parentMobile: '+91 94442 87655',
      emergencyContact: '+91 98402 34567',
      status: 'OUTSIDE_CAMPUS',
      currentStage: 'GATE',
      approvals: {
        create: [
          {
            stage: 'MENTOR',
            approverId: mentor1User.id,
            approverName: mentor1User.name,
            approverRole: 'MENTOR',
            status: 'APPROVED',
            remarks: 'Parent spoke over phone and confirmed marriage invitation.',
            timestamp: new Date(Date.now() - 30 * 3600 * 1000),
          },
          {
            stage: 'HOD',
            approverId: hodCSEUser.id,
            approverName: hodCSEUser.name,
            approverRole: 'HOD',
            status: 'APPROVED',
            remarks: 'Family function approved.',
            timestamp: new Date(Date.now() - 26 * 3600 * 1000),
          },
          {
            stage: 'ASSISTANT_DIRECTOR',
            approverId: adUser.id,
            approverName: adUser.name,
            approverRole: 'ASSISTANT_DIRECTOR',
            status: 'APPROVED',
            remarks: 'Leave approved as per policy.',
            timestamp: new Date(Date.now() - 20 * 3600 * 1000),
          },
          {
            stage: 'WARDEN',
            approverId: wardenBhavaniUser.id,
            approverName: wardenBhavaniUser.name,
            approverRole: 'WARDEN',
            status: 'APPROVED',
            remarks: 'Hostel exit verified with mother.',
            timestamp: new Date(Date.now() - 14 * 3600 * 1000),
          },
        ],
      },
      qrCode: {
        create: {
          qrPayload: token2,
          qrCodeDataUrl: qr2DataUrl,
          expiresAt: new Date(Date.now() + 48 * 3600 * 1000),
          isValid: true,
          scanCount: 1,
        },
      },
      exitRecord: {
        create: {
          studentId: student2.id,
          watchmanId: watchman1User.id,
          watchmanName: watchman1User.name,
          exitGate: 'Main Gate 1 (North Gate)',
          exitTimestamp: new Date(Date.now() - 8 * 3600 * 1000),
          remarks: 'Student ID card inspected. Exit allowed with luggage.',
        },
      },
    },
  });

  // OUTPASS 3: Pending Mentor Approval (Vishnu Vardhan)
  await prisma.outpassRequest.create({
    data: {
      requestNumber: 'DSU-OP-2026-0003',
      studentId: student3.id,
      reason: 'Medical Consultation at Apollo Hospital',
      destination: 'Trichy',
      departureDate: '2026-11-09',
      departureTime: '08:30',
      returnDate: '2026-11-09',
      returnTime: '19:00',
      parentMobile: '+91 94443 87656',
      emergencyContact: '+91 98403 45678',
      status: 'PENDING_MENTOR',
      currentStage: 'MENTOR',
    },
  });

  // OUTPASS 4: Pending HOD Approval (Divya Bharathi)
  await prisma.outpassRequest.create({
    data: {
      requestNumber: 'DSU-OP-2026-0004',
      studentId: student4.id,
      reason: 'Campus Placement Drive at TCS Siruseri',
      destination: 'Chennai',
      departureDate: '2026-11-10',
      departureTime: '05:00',
      returnDate: '2026-11-11',
      returnTime: '21:00',
      parentMobile: '+91 94444 87657',
      emergencyContact: '+91 98404 56789',
      status: 'PENDING_HOD',
      currentStage: 'HOD',
      approvals: {
        create: [
          {
            stage: 'MENTOR',
            approverId: mentor1User.id,
            approverName: mentor1User.name,
            approverRole: 'MENTOR',
            status: 'APPROVED',
            remarks: 'Interview call letter verified. All clear.',
            timestamp: new Date(Date.now() - 4 * 3600 * 1000),
          },
        ],
      },
    },
  });

  // OUTPASS 5: Pending AD Approval (Karthik Raja)
  await prisma.outpassRequest.create({
    data: {
      requestNumber: 'DSU-OP-2026-0005',
      studentId: student5.id,
      reason: 'Passport Document Verification Appointment at RPO',
      destination: 'Tiruchirappalli',
      departureDate: '2026-11-11',
      departureTime: '09:00',
      returnDate: '2026-11-11',
      returnTime: '17:30',
      parentMobile: '+91 94445 87658',
      emergencyContact: '+91 98405 67890',
      status: 'PENDING_AD',
      currentStage: 'ASSISTANT_DIRECTOR',
      approvals: {
        create: [
          {
            stage: 'MENTOR',
            approverId: mentor1User.id,
            approverName: mentor1User.name,
            approverRole: 'MENTOR',
            status: 'APPROVED',
            remarks: 'Appointment slip verified.',
            timestamp: new Date(Date.now() - 8 * 3600 * 1000),
          },
          {
            stage: 'HOD',
            approverId: hodCSEUser.id,
            approverName: hodCSEUser.name,
            approverRole: 'HOD',
            status: 'APPROVED',
            remarks: 'Forwarded for AD approval.',
            timestamp: new Date(Date.now() - 5 * 3600 * 1000),
          },
        ],
      },
    },
  });

  // OUTPASS 6: Pending Warden Verification (Harish Kumar)
  await prisma.outpassRequest.create({
    data: {
      requestNumber: 'DSU-OP-2026-0006',
      studentId: student6.id,
      reason: 'Home visit for Diwali festive weekend',
      destination: 'Madurai, Tamil Nadu',
      departureDate: '2026-11-12',
      departureTime: '16:00',
      returnDate: '2026-11-16',
      returnTime: '07:30',
      parentMobile: '+91 94446 87659',
      emergencyContact: '+91 98406 78901',
      status: 'PENDING_WARDEN',
      currentStage: 'WARDEN',
      approvals: {
        create: [
          {
            stage: 'MENTOR',
            approverId: mentor1User.id,
            approverName: mentor1User.name,
            approverRole: 'MENTOR',
            status: 'APPROVED',
            remarks: 'Parent letter received via email.',
            timestamp: new Date(Date.now() - 14 * 3600 * 1000),
          },
          {
            stage: 'HOD',
            approverId: hodCSEUser.id,
            approverName: hodCSEUser.name,
            approverRole: 'HOD',
            status: 'APPROVED',
            remarks: 'Approved.',
            timestamp: new Date(Date.now() - 10 * 3600 * 1000),
          },
          {
            stage: 'ASSISTANT_DIRECTOR',
            approverId: adUser.id,
            approverName: adUser.name,
            approverRole: 'ASSISTANT_DIRECTOR',
            status: 'APPROVED',
            remarks: 'Sanctioned.',
            timestamp: new Date(Date.now() - 6 * 3600 * 1000),
          },
        ],
      },
    },
  });

  // OUTPASS 7: Completed & Returned (Sneha Latha)
  const token7 = 'DSU_SEC_88B3C102EF99_007';
  const qr7DataUrl = await generateQR(`DSU-VERIFY:${token7}:920421104077:DSU-OP-2026-0007`);
  await prisma.outpassRequest.create({
    data: {
      requestNumber: 'DSU-OP-2026-0007',
      studentId: student7.id,
      reason: 'Paper Presentation at Anna University CEG Campus',
      destination: 'Chennai, Tamil Nadu',
      departureDate: '2026-11-04',
      departureTime: '07:00',
      returnDate: '2026-11-05',
      returnTime: '21:00',
      parentMobile: '+91 94447 87660',
      emergencyContact: '+91 98407 89012',
      status: 'RETURNED',
      currentStage: 'COMPLETED',
      approvals: {
        create: [
          {
            stage: 'MENTOR',
            approverId: mentor1User.id,
            approverName: mentor1User.name,
            approverRole: 'MENTOR',
            status: 'APPROVED',
            remarks: 'Conference certificate verified.',
            timestamp: new Date(Date.now() - 96 * 3600 * 1000),
          },
          {
            stage: 'HOD',
            approverId: hodCSEUser.id,
            approverName: hodCSEUser.name,
            approverRole: 'HOD',
            status: 'APPROVED',
            remarks: 'Presentation sanctioned.',
            timestamp: new Date(Date.now() - 90 * 3600 * 1000),
          },
          {
            stage: 'ASSISTANT_DIRECTOR',
            approverId: adUser.id,
            approverName: adUser.name,
            approverRole: 'ASSISTANT_DIRECTOR',
            status: 'APPROVED',
            remarks: 'Approved.',
            timestamp: new Date(Date.now() - 84 * 3600 * 1000),
          },
          {
            stage: 'WARDEN',
            approverId: wardenBhavaniUser.id,
            approverName: wardenBhavaniUser.name,
            approverRole: 'WARDEN',
            status: 'APPROVED',
            remarks: 'Approved with parent consent.',
            timestamp: new Date(Date.now() - 78 * 3600 * 1000),
          },
        ],
      },
      qrCode: {
        create: {
          qrPayload: token7,
          qrCodeDataUrl: qr7DataUrl,
          expiresAt: new Date(Date.now() - 24 * 3600 * 1000),
          isValid: false,
          scanCount: 2,
        },
      },
      exitRecord: {
        create: {
          studentId: student7.id,
          watchmanId: watchman1User.id,
          watchmanName: watchman1User.name,
          exitGate: 'Main Gate 1 (North Gate)',
          exitTimestamp: new Date(Date.now() - 72 * 3600 * 1000),
          remarks: 'Student departed via campus bus stand.',
        },
      },
      returnRecord: {
        create: {
          studentId: student7.id,
          watchmanId: watchman2User.id,
          watchmanName: watchman2User.name,
          returnGate: 'South Gate 2',
          returnTimestamp: new Date(Date.now() - 48 * 3600 * 1000),
          isLate: false,
          lateDurationMinutes: 0,
          remarks: 'Returned safely before reporting time.',
        },
      },
    },
  });

  // DAY PASS 1: Ready For Exit (Arun Kumar - Same Day local hospital visit)
  const dpToken1 = 'DSU_DP_SEC_55A1290C_001';
  const dp1DataUrl = await generateQR(`DSU-VERIFY:${dpToken1}:920421104001:DSU-DP-2026-0001`);
  const todayStr = new Date().toISOString().split('T')[0];
  await prisma.outpassRequest.create({
    data: {
      requestNumber: 'DSU-DP-2026-0001',
      category: 'DAY_PASS',
      studentId: student1.id,
      reason: 'Medical checkup at Trichy Apollo Specialty Hospital',
      destination: 'Trichy City, Tamil Nadu',
      departureDate: todayStr,
      departureTime: '09:00',
      returnDate: todayStr,
      returnTime: '19:00',
      parentMobile: '+91 94441 87654',
      emergencyContact: '+91 98401 23456',
      status: 'READY_FOR_EXIT',
      currentStage: 'GATE',
      approvals: {
        create: [
          {
            stage: 'MENTOR',
            approverId: mentor1User.id,
            approverName: mentor1User.name,
            approverRole: 'MENTOR',
            status: 'APPROVED',
            remarks: 'Verified medical appointment prescription with parent.',
            timestamp: new Date(Date.now() - 4 * 3600 * 1000),
          },
          {
            stage: 'HOD',
            approverId: hodCSEUser.id,
            approverName: 'Department Head',
            approverRole: 'HOD',
            status: 'NOT_REQUIRED',
            remarks: 'Not required for Day Pass workflow.',
            timestamp: new Date(Date.now() - 4 * 3600 * 1000),
          },
          {
            stage: 'ASSISTANT_DIRECTOR',
            approverId: adUser.id,
            approverName: 'Assistant Director',
            approverRole: 'ASSISTANT_DIRECTOR',
            status: 'NOT_REQUIRED',
            remarks: 'Not required for Day Pass workflow.',
            timestamp: new Date(Date.now() - 4 * 3600 * 1000),
          },
          {
            stage: 'WARDEN',
            approverId: wardenCauveryUser.id,
            approverName: wardenCauveryUser.name,
            approverRole: 'WARDEN',
            status: 'APPROVED',
            remarks: 'Hostel day pass verified. Return curfew set to 7:00 PM.',
            timestamp: new Date(Date.now() - 2 * 3600 * 1000),
          },
        ],
      },
      qrCode: {
        create: {
          qrPayload: dpToken1,
          qrCodeDataUrl: dp1DataUrl,
          expiresAt: new Date(Date.now() + 24 * 3600 * 1000),
          isValid: true,
        },
      },
    },
  });

  // DAY PASS 2: Pending Mentor (Vishnu Vardhan)
  await prisma.outpassRequest.create({
    data: {
      requestNumber: 'DSU-DP-2026-0002',
      category: 'DAY_PASS',
      studentId: student3.id,
      reason: 'Purchasing semester project electronic hardware components in city',
      destination: 'Central Bus Stand, Trichy',
      departureDate: todayStr,
      departureTime: '13:00',
      returnDate: todayStr,
      returnTime: '18:30',
      parentMobile: '+91 94443 87656',
      emergencyContact: '+91 98403 45678',
      status: 'PENDING_MENTOR',
      currentStage: 'MENTOR',
      approvals: {
        create: [
          {
            stage: 'HOD',
            approverId: hodCSEUser.id,
            approverName: 'Department Head',
            approverRole: 'HOD',
            status: 'NOT_REQUIRED',
            remarks: 'Not required for Day Pass.',
            timestamp: new Date(),
          },
          {
            stage: 'ASSISTANT_DIRECTOR',
            approverId: adUser.id,
            approverName: 'Assistant Director',
            approverRole: 'ASSISTANT_DIRECTOR',
            status: 'NOT_REQUIRED',
            remarks: 'Not required for Day Pass.',
            timestamp: new Date(),
          },
        ],
      },
    },
  });

  // Notifications
  const sampleNotifications = [
    {
      userId: student1User.id,
      title: 'Outpass Approved & Ready for Exit',
      message: 'Your outpass DSU-OP-2026-0001 has been approved by the Warden. Your QR code is now active.',
      type: 'APPROVAL',
      link: '/student/outpass/DSU-OP-2026-0001',
    },
    {
      userId: mentor1User.id,
      title: 'New Outpass Request Awaiting Approval',
      message: 'Student Vishnu Vardhan K (920421104088) submitted a new outpass request.',
      type: 'APPROVAL',
      link: '/mentor',
    },
    {
      userId: hodCSEUser.id,
      title: 'Mentor Approved Request Forwarded',
      message: 'Student Divya Bharathi M (920421104015) was approved by Mentor and forwarded for your review.',
      type: 'APPROVAL',
      link: '/hod',
    },
    {
      userId: adUser.id,
      title: 'Request Awaiting AD Sanction',
      message: 'Student Karthik Raja N (920421104099) outpass request forwarded by HOD.',
      type: 'APPROVAL',
      link: '/ad',
    },
    {
      userId: wardenCauveryUser.id,
      title: 'Hostel Verification Required',
      message: 'Student Harish Kumar V (920421104033) requires hostel exit clearance.',
      type: 'APPROVAL',
      link: '/warden',
    },
    {
      userId: watchman1User.id,
      title: 'Student Exited Campus',
      message: 'Priya Dharshini R (920421104042) scanned and logged as OUTSIDE CAMPUS at Main Gate 1.',
      type: 'EXIT',
      link: '/watchman',
    },
  ];

  for (const n of sampleNotifications) {
    await prisma.notification.create({ data: n });
  }

  // System Settings
  const defaultSettings = [
    {
      key: 'APPROVAL_FLOW',
      value: 'STUDENT -> MENTOR -> HOD -> ASSISTANT_DIRECTOR -> WARDEN -> WATCHMAN_GATE',
      description: 'Mandatory sequential approval pipeline for outpasses',
    },
    {
      key: 'MAX_OUTPASS_DURATION_DAYS',
      value: '7',
      description: 'Maximum allowable outpass duration without special syndicate approval',
    },
    {
      key: 'HOSTEL_CURFEW_TIME',
      value: '20:30',
      description: 'Standard campus reporting time for return passes',
    },
    {
      key: 'REQUIRE_PARENT_CONSENT_FOR_WEEKEND',
      value: 'true',
      description: 'Require mentors to log parent confirmation before approval',
    },
    {
      key: 'EMERGENCY_ALERTS_ENABLED',
      value: 'true',
      description: 'Send immediate alert on overdue returns past midnight',
    },
  ];

  for (const s of defaultSettings) {
    await prisma.systemSetting.create({ data: s });
  }

  // Audit Logs
  await prisma.auditLog.create({
    data: {
      userId: adminUser.id,
      userName: adminUser.name,
      userRole: 'SUPER_ADMIN',
      action: 'SYSTEM_INITIALIZED',
      entityType: 'SYSTEM',
      entityId: 'ROOT',
      details: 'DSU Digital Outpass Management Portal initialized with base academic and hostel entities.',
    },
  });

  console.log('Database seeded successfully with all 7 roles and realistic data!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

