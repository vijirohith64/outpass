const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');
const prisma = new PrismaClient();

async function main() {
  console.log('Extracting all data from SQLite database...');

  const data = {
    departments: await prisma.department.findMany(),
    courses: await prisma.course.findMany(),
    hostels: await prisma.hostel.findMany(),
    rooms: await prisma.room.findMany(),
    users: await prisma.user.findMany(),
    students: await prisma.student.findMany(),
    outpassRequests: await prisma.outpassRequest.findMany(),
    outpassApprovals: await prisma.outpassApproval.findMany(),
    outpassQrCodes: await prisma.outpassQrCode.findMany(),
    exitRecords: await prisma.exitRecord.findMany(),
    returnRecords: await prisma.returnRecord.findMany(),
    notifications: await prisma.notification.findMany(),
    auditLogs: await prisma.auditLog.findMany(),
    systemSettings: await prisma.systemSetting.findMany(),
  };

  const dumpPath = path.join(__dirname, 'sqlite-dump.json');
  fs.writeFileSync(dumpPath, JSON.stringify(data, null, 2), 'utf-8');
  console.log(`Successfully dumped full SQLite database to: ${dumpPath}`);
  console.log(`File size: ${fs.statSync(dumpPath).size} bytes`);
}

main()
  .catch((e) => {
    console.error('Error dumping SQLite database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

