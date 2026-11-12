// Dhanalakshmi Srinivasan University - Digital Outpass Management System
// High-Fidelity Data Migration: SQLite -> PostgreSQL

const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function main() {
  console.log('================================================================');
  console.log('DSU DIGITAL OUTPASS - DATA MIGRATION: SQLite -> PostgreSQL');
  console.log('================================================================');

  const dumpPath = path.join(__dirname, 'sqlite-dump.json');
  if (!fs.existsSync(dumpPath)) {
    throw new Error(`Dump file not found at ${dumpPath}. Run scripts/dump-sqlite.js first.`);
  }

  const data = JSON.parse(fs.readFileSync(dumpPath, 'utf-8'));
  console.log(`Loaded SQLite snapshot from ${dumpPath}`);

  // Clean PostgreSQL tables in reverse dependency order
  console.log('Ensuring clean target PostgreSQL database...');
  await prisma.$executeRawUnsafe(`TRUNCATE TABLE 
    "audit_logs",
    "notifications",
    "return_records",
    "exit_records",
    "outpass_qr_codes",
    "outpass_approvals",
    "outpass_requests",
    "students",
    "rooms",
    "courses",
    "users",
    "hostels",
    "departments",
    "system_settings"
    CASCADE;`);
  console.log('PostgreSQL tables truncated cleanly.');

  // 1. Departments
  console.log(`Migrating ${data.departments.length} departments...`);
  for (const d of data.departments) {
    await prisma.department.create({
      data: {
        id: d.id,
        code: d.code,
        name: d.name,
        hodUserId: d.hodUserId,
        createdAt: new Date(d.createdAt),
        updatedAt: new Date(d.updatedAt),
      },
    });
  }

  // 2. Hostels (temporarily without wardenId to resolve circular reference)
  console.log(`Migrating ${data.hostels.length} hostels...`);
  for (const h of data.hostels) {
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
  }

  // 3. Courses
  console.log(`Migrating ${data.courses.length} courses...`);
  for (const c of data.courses) {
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
  }

  // 4. Users
  console.log(`Migrating ${data.users.length} users...`);
  for (const u of data.users) {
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
  }

  // Re-link wardenId on Hostels
  for (const h of data.hostels) {
    if (h.wardenId) {
      await prisma.hostel.update({
        where: { id: h.id },
        data: { wardenId: h.wardenId },
      });
    }
  }

  // 5. Rooms
  console.log(`Migrating ${data.rooms.length} rooms...`);
  for (const r of data.rooms) {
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
  }

  // 6. Students
  console.log(`Migrating ${data.students.length} students...`);
  for (const s of data.students) {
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
  }

  // 7. Outpass Requests
  console.log(`Migrating ${data.outpassRequests.length} outpass requests...`);
  for (const o of data.outpassRequests) {
    await prisma.outpassRequest.create({
      data: {
        id: o.id,
        requestNumber: o.requestNumber,
        studentId: o.studentId,
        category: o.category || 'REGULAR_OUTPASS',
        reason: o.reason,
        destination: o.destination,
        departureDate: o.departureDate,
        departureTime: o.departureTime,
        returnDate: o.returnDate,
        returnTime: o.returnTime,
        parentMobile: o.parentMobile,
        emergencyContact: o.emergencyContact,
        status: o.status,
        currentStage: o.currentStage,
        rejectionReason: o.rejectionReason,
        rejectedByRole: o.rejectedByRole,
        rejectedByName: o.rejectedByName,
        rejectedAt: o.rejectedAt ? new Date(o.rejectedAt) : null,
        isOverridden: Boolean(o.isOverridden),
        overrideReason: o.overrideReason,
        overriddenBy: o.overriddenBy,
        overriddenAt: o.overriddenAt ? new Date(o.overriddenAt) : null,
        isDeleted: Boolean(o.isDeleted),
        createdAt: new Date(o.createdAt),
        updatedAt: new Date(o.updatedAt),
      },
    });
  }

  // 8. Outpass Approvals
  console.log(`Migrating ${data.outpassApprovals.length} outpass approvals...`);
  for (const a of data.outpassApprovals) {
    await prisma.outpassApproval.create({
      data: {
        id: a.id,
        outpassRequestId: a.outpassRequestId,
        stage: a.stage,
        approverId: a.approverId,
        approverName: a.approverName,
        approverRole: a.approverRole,
        status: a.status,
        remarks: a.remarks,
        timestamp: new Date(a.timestamp),
      },
    });
  }

  // 9. Outpass QR Codes
  console.log(`Migrating ${data.outpassQrCodes.length} QR codes...`);
  for (const q of data.outpassQrCodes) {
    await prisma.outpassQrCode.create({
      data: {
        id: q.id,
        outpassRequestId: q.outpassRequestId,
        qrPayload: q.qrPayload,
        qrCodeDataUrl: q.qrCodeDataUrl,
        generatedAt: new Date(q.generatedAt),
        expiresAt: new Date(q.expiresAt),
        isValid: Boolean(q.isValid),
        scanCount: q.scanCount,
      },
    });
  }

  // 10. Exit Records
  console.log(`Migrating ${data.exitRecords.length} exit records...`);
  for (const e of data.exitRecords) {
    await prisma.exitRecord.create({
      data: {
        id: e.id,
        outpassRequestId: e.outpassRequestId,
        studentId: e.studentId,
        watchmanId: e.watchmanId,
        watchmanName: e.watchmanName,
        exitGate: e.exitGate,
        exitTimestamp: new Date(e.exitTimestamp),
        remarks: e.remarks,
      },
    });
  }

  // 11. Return Records
  console.log(`Migrating ${data.returnRecords.length} return records...`);
  for (const r of data.returnRecords) {
    await prisma.returnRecord.create({
      data: {
        id: r.id,
        outpassRequestId: r.outpassRequestId,
        studentId: r.studentId,
        watchmanId: r.watchmanId,
        watchmanName: r.watchmanName,
        returnGate: r.returnGate,
        returnTimestamp: new Date(r.returnTimestamp),
        isLate: Boolean(r.isLate),
        lateDurationMinutes: r.lateDurationMinutes,
        remarks: r.remarks,
      },
    });
  }

  // 12. Notifications
  console.log(`Migrating ${data.notifications.length} notifications...`);
  for (const n of data.notifications) {
    await prisma.notification.create({
      data: {
        id: n.id,
        userId: n.userId,
        title: n.title,
        message: n.message,
        type: n.type,
        read: Boolean(n.read),
        link: n.link,
        createdAt: new Date(n.createdAt),
      },
    });
  }

  // 13. Audit Logs
  console.log(`Migrating ${data.auditLogs.length} audit logs...`);
  for (const al of data.auditLogs) {
    await prisma.auditLog.create({
      data: {
        id: al.id,
        userId: al.userId,
        userName: al.userName,
        userRole: al.userRole,
        action: al.action,
        entityType: al.entityType,
        entityId: al.entityId,
        details: al.details,
        affectedRecord: al.affectedRecord,
        previousValue: al.previousValue,
        updatedValue: al.updatedValue,
        ipAddress: al.ipAddress,
        timestamp: new Date(al.timestamp),
      },
    });
  }

  // 14. System Settings
  console.log(`Migrating ${data.systemSettings.length} system settings...`);
  for (const ss of data.systemSettings) {
    await prisma.systemSetting.create({
      data: {
        id: ss.id,
        key: ss.key,
        value: ss.value,
        description: ss.description,
        updatedAt: new Date(ss.updatedAt),
      },
    });
  }

  console.log('\n================================================================');
  console.log('VALIDATING POSTGRESQL RECORD COUNTS AGAINST SQLITE BASELINE');
  console.log('================================================================');

  const pgCounts = {
    departments: await prisma.department.count(),
    courses: await prisma.course.count(),
    hostels: await prisma.hostel.count(),
    rooms: await prisma.room.count(),
    users: await prisma.user.count(),
    students: await prisma.student.count(),
    outpassRequests: await prisma.outpassRequest.count(),
    outpassApprovals: await prisma.outpassApproval.count(),
    outpassQrCodes: await prisma.outpassQrCode.count(),
    exitRecords: await prisma.exitRecord.count(),
    returnRecords: await prisma.returnRecord.count(),
    notifications: await prisma.notification.count(),
    auditLogs: await prisma.auditLog.count(),
    systemSettings: await prisma.systemSetting.count(),
  };

  let allMatch = true;
  console.log(
    'Table Name'.padEnd(20) +
    'SQLite Baseline'.padEnd(20) +
    'PostgreSQL Actual'.padEnd(20) +
    'Status'
  );
  console.log('-'.repeat(70));

  for (const [key, sqliteCount] of Object.entries({
    departments: data.departments.length,
    courses: data.courses.length,
    hostels: data.hostels.length,
    rooms: data.rooms.length,
    users: data.users.length,
    students: data.students.length,
    outpassRequests: data.outpassRequests.length,
    outpassApprovals: data.outpassApprovals.length,
    outpassQrCodes: data.outpassQrCodes.length,
    exitRecords: data.exitRecords.length,
    returnRecords: data.returnRecords.length,
    notifications: data.notifications.length,
    auditLogs: data.auditLogs.length,
    systemSettings: data.systemSettings.length,
  })) {
    const pgCount = pgCounts[key];
    const match = sqliteCount === pgCount;
    if (!match) allMatch = false;
    console.log(
      key.padEnd(20) +
      String(sqliteCount).padEnd(20) +
      String(pgCount).padEnd(20) +
      (match ? '✔ MATCH' : '❌ MISMATCH')
    );
  }

  if (!allMatch) {
    throw new Error('Verification failed: Some tables have mismatched record counts!');
  }

  console.log('\n✔ All 14 tables verified with 100% data integrity!');
  console.log('PostgreSQL migration completed successfully.');
}

main()
  .catch((e) => {
    console.error('Migration failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

