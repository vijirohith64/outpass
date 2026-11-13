// Dhanalakshmi Srinivasan University - Digital Outpass Management System
// Supabase PostgreSQL Setup & Data Seeding Utility

const { execSync } = require('child_process');
const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

async function main() {
  console.log('================================================================');
  console.log('DSU DIGITAL OUTPASS - SUPABASE POSTGRESQL INITIALIZATION');
  console.log('================================================================\n');

  // Check custom argument or env
  const customUrl = process.argv[2];
  if (customUrl) {
    process.env.DATABASE_URL = customUrl;
    console.log('Using DATABASE_URL provided via command line argument.\n');
  }

  const currentDbUrl = process.env.DATABASE_URL || '';
  if (!currentDbUrl || currentDbUrl.includes('localhost') || currentDbUrl.includes('127.0.0.1')) {
    console.error('ERROR: DATABASE_URL is currently set to localhost or empty!');
    console.log('\nPlease run this script with your Supabase connection string:');
    console.log('  node scripts/setup-supabase.js "postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true"\n');
    console.log('Or update your .env file with your Supabase connection string first.\n');
    process.exit(1);
  }

  // Mask password for display
  const maskedUrl = currentDbUrl.replace(/:([^:@]+)@/, ':****@');
  console.log(`Target Cloud Database: ${maskedUrl}\n`);

  // Step 1: Run Prisma DB Push
  console.log('Step 1: Pushing Prisma Schema and 75 High-Performance Indexes to Supabase...');
  try {
    execSync('npx prisma db push --skip-generate', {
      stdio: 'inherit',
      env: { ...process.env, DATABASE_URL: currentDbUrl },
    });
    console.log('\n✔ Supabase database schema synced successfully.\n');
  } catch (err) {
    console.error('\n❌ Failed to sync schema to Supabase. Please check your password and connection URI.');
    process.exit(1);
  }

  // Step 2: Seed / Migrate all existing records
  console.log('Step 2: Migrating existing accounts and outpass records to Supabase...');
  const prisma = new PrismaClient({
    datasources: { db: { url: currentDbUrl } },
  });

  try {
    const dumpPath = path.join(__dirname, 'sqlite-dump.json');
    if (!fs.existsSync(dumpPath)) {
      throw new Error(`Dump file not found at ${dumpPath}`);
    }

    const data = JSON.parse(fs.readFileSync(dumpPath, 'utf-8'));

    // Clean tables in reverse dependency order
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

    // 1. Departments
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

    // 2. Hostels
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

    // 9. QR Codes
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

    const userCount = await prisma.user.count();
    const studentCount = await prisma.student.count();
    const outpassCount = await prisma.outpassRequest.count();

    console.log('✔ All records successfully seeded into Supabase:');
    console.log(`   - Users: ${userCount}`);
    console.log(`   - Students: ${studentCount}`);
    console.log(`   - Outpasses: ${outpassCount}`);
    console.log('\n================================================================');
    console.log('🎉 SUPABASE POSTGRESQL DATABASE IS FULLY CONFIGURED & READY!');
    console.log('================================================================');
  } catch (err) {
    console.error('Data migration error:', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(console.error);

