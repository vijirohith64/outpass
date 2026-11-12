const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const counts = {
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

  console.log('--- CURRENT SQLITE RECORD COUNTS ---');
  console.log(JSON.stringify(counts, null, 2));

  // Role breakdown
  const roles = await prisma.user.groupBy({
    by: ['role'],
    _count: { id: true },
  });
  console.log('--- USER ROLES BREAKDOWN ---');
  console.log(JSON.stringify(roles, null, 2));

  // Outpass categories breakdown
  const categories = await prisma.outpassRequest.groupBy({
    by: ['category'],
    _count: { id: true },
  });
  console.log('--- OUTPASS CATEGORIES BREAKDOWN ---');
  console.log(JSON.stringify(categories, null, 2));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

