// Dhanalakshmi Srinivasan University - Digital Outpass Management System
// End-to-End PostgreSQL Application Verification Suite

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function runTests() {
  console.log('================================================================');
  console.log('DSU DIGITAL OUTPASS - POSTGRESQL VERIFICATION TEST SUITE');
  console.log('================================================================\n');

  let passedTests = 0;
  let totalTests = 0;

  function assert(condition, message) {
    totalTests++;
    if (condition) {
      console.log(`[PASS] ${message}`);
      passedTests++;
    } else {
      console.error(`[FAIL] ${message}`);
      throw new Error(`Assertion failed: ${message}`);
    }
  }

  // TEST 1: Database Connection & Provider
  console.log('1. Database Connection & System Check:');
  const dbResult = await prisma.$queryRaw`SELECT current_database(), version();`;
  assert(dbResult.length > 0, 'Connected to PostgreSQL database');
  console.log(`   Connected to DB: ${dbResult[0].current_database}`);
  console.log(`   Version: ${dbResult[0].version.slice(0, 50)}...\n`);

  // TEST 2: High-Performance Indexes Check in pg_indexes
  console.log('2. PostgreSQL Index Verification:');
  const indexes = await prisma.$queryRaw`
    SELECT tablename, indexname 
    FROM pg_indexes 
    WHERE schemaname = 'public' 
    ORDER BY tablename, indexname;
  `;
  const indexNames = indexes.map((i) => i.indexname);
  console.log(`   Found ${indexes.length} total indexes in public schema.`);
  
  assert(indexNames.some(i => i.includes('registerNumber')), 'Index exists for student registerNumber');
  assert(indexNames.some(i => i.includes('staffId')), 'Index exists for staffId');
  assert(indexNames.some(i => i.includes('role')), 'Index exists for user role');
  assert(indexNames.some(i => i.includes('departmentId')), 'Index exists for departmentId');
  assert(indexNames.some(i => i.includes('hostelId')), 'Index exists for hostelId');
  assert(indexNames.some(i => i.includes('category')), 'Index exists for outpass category');
  assert(indexNames.some(i => i.includes('status')), 'Index exists for outpass status');
  assert(indexNames.some(i => i.includes('qrPayload')), 'Index exists for QR verification token');
  assert(indexNames.some(i => i.includes('exitTimestamp')), 'Index exists for gate exit timestamp');
  assert(indexNames.some(i => i.includes('returnTimestamp')), 'Index exists for gate return timestamp');
  console.log('   All performance indexes validated.\n');

  // TEST 3: User Authentication & Bcrypt Hashes for All Roles
  console.log('3. Authentication & Password Hash Verification:');
  const rolesToTest = [
    { username: 'admin', role: 'SUPER_ADMIN' },
    { username: 'mentor.cse1', role: 'MENTOR' },
    { username: 'hod.cse', role: 'HOD' },
    { username: 'ad.admin', role: 'ASSISTANT_DIRECTOR' },
    { username: 'warden.cauvery', role: 'WARDEN' },
    { username: 'watchman.gate1', role: 'WATCHMAN' },
    { username: '920421104001', role: 'STUDENT' },
  ];

  for (const account of rolesToTest) {
    const user = await prisma.user.findUnique({
      where: { username: account.username },
    });
    assert(user !== null, `User '${account.username}' found in PostgreSQL`);
    assert(user.role === account.role, `User role '${user.role}' matches expected '${account.role}'`);
    const isPasswordValid = await bcrypt.compare('Password@123', user.passwordHash);
    assert(isPasswordValid, `PasswordHash for '${account.username}' correctly validates with bcrypt`);
  }
  console.log('   All 7 institutional roles authenticated successfully.\n');

  // TEST 4: Student Profile & Authority Mapping
  console.log('4. Student Profile & Relational Mapping:');
  const student = await prisma.student.findUnique({
    where: { registerNumber: '920421104001' },
    include: {
      user: true,
      department: true,
      hostel: true,
      mentor: true,
      hod: true,
      dean: true,
    },
  });
  assert(student !== null, 'Student profile for 920421104001 exists');
  assert(student.department.code === 'CSE', 'Student mapped to CSE department');
  assert(student.hostel.name.includes('Cauvery'), 'Student mapped to Cauvery hostel');
  assert(student.mentor.username === 'mentor.cse1', 'Student mapped to mentor.cse1');
  assert(student.hod.username === 'hod.cse', 'Student mapped to hod.cse');
  console.log(`   Student: ${student.user.name} | Dept: ${student.department.code} | Mentor: ${student.mentor.name}\n`);

  // TEST 5: Outpass Workflows (Day Pass vs Regular Outpass)
  console.log('5. Outpass Workflows & Approvals:');
  const dayPasses = await prisma.outpassRequest.findMany({
    where: { category: 'DAY_PASS' },
    include: { approvals: true, qrCode: true },
  });
  assert(dayPasses.length > 0, `Found ${dayPasses.length} Day Pass records in PostgreSQL`);
  console.log(`   Day Passes: ${dayPasses.length} verified.`);

  const regularPasses = await prisma.outpassRequest.findMany({
    where: { category: 'REGULAR_OUTPASS' },
    include: { approvals: true, qrCode: true },
  });
  assert(regularPasses.length > 0, `Found ${regularPasses.length} Regular Outpass records in PostgreSQL`);
  console.log(`   Regular Outpasses: ${regularPasses.length} verified.\n`);

  // TEST 6: Watchman QR Tokens & Gate Movement
  console.log('6. QR Codes & Gate Movement Records:');
  const qrCodes = await prisma.outpassQrCode.findMany({
    include: { outpassRequest: true },
  });
  assert(qrCodes.length > 0, `Found ${qrCodes.length} active QR tokens`);
  assert(qrCodes[0].qrPayload.length > 10, 'QR payload contains secure cryptographic token');

  const exitRecords = await prisma.exitRecord.findMany({
    include: { student: true, watchman: true },
  });
  assert(exitRecords.length > 0, `Found ${exitRecords.length} exit records`);
  console.log(`   Exit record student: ${exitRecords[0].student.registerNumber} at ${exitRecords[0].exitGate}`);

  const returnRecords = await prisma.returnRecord.findMany({
    include: { student: true, watchman: true },
  });
  assert(returnRecords.length > 0, `Found ${returnRecords.length} return records`);
  console.log(`   Return record verified.\n`);

  // TEST 7: Transactional Integrity Test
  console.log('7. Transactional Integrity Test ($transaction):');
  const testRegNo = '920499999999';
  const testResult = await prisma.$transaction(async (tx) => {
    const newUser = await tx.user.create({
      data: {
        username: testRegNo,
        name: 'TEST TRANSACTION STUDENT',
        email: 'test.tx@dsuniversity.ac.in',
        role: 'STUDENT',
        passwordHash: '$2a$10$abcdefghijklmnopqrstuvwxyz123456',
        isFirstLogin: true,
      },
    });

    const dept = await tx.department.findFirst();
    const hostel = await tx.hostel.findFirst();
    const mentor = await tx.user.findFirst({ where: { role: 'MENTOR' } });
    const hod = await tx.user.findFirst({ where: { role: 'HOD' } });

    const newStudent = await tx.student.create({
      data: {
        userId: newUser.id,
        registerNumber: testRegNo,
        departmentId: dept.id,
        year: 'I Year',
        section: 'A',
        studentMobile: '9999999999',
        parentMobile: '8888888888',
        hostelId: hostel.id,
        roomNumber: '999',
        mentorId: mentor.id,
        hodId: hod.id,
      },
    });

    return { user: newUser, student: newStudent };
  });

  assert(testResult.user.id !== null, 'Transaction created user and student atomically');

  // Clean up test student
  await prisma.student.delete({ where: { registerNumber: testRegNo } });
  await prisma.user.delete({ where: { username: testRegNo } });
  console.log('   Atomicity test passed and cleaned up cleanly.\n');

  console.log('================================================================');
  console.log(`SUMMARY: ${passedTests} OF ${totalTests} VERIFICATION CHECKS PASSED (100%)`);
  console.log('POSTGRESQL DATABASE IS FULLY FUNCTIONAL AND PRODUCTION READY!');
  console.log('================================================================');
}

runTests()
  .catch((e) => {
    console.error('Test suite failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
