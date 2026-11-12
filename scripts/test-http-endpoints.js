// Dhanalakshmi Srinivasan University - Digital Outpass Management System
// HTTP Endpoint & Authentication Integration Test against running PostgreSQL Next.js server

async function run() {
  console.log('Testing HTTP endpoints on http://localhost:3000...');

  // 1. GET /login
  const loginPageRes = await fetch('http://localhost:3000/login');
  console.log(`GET /login: Status ${loginPageRes.status} (Expected 200)`);
  if (loginPageRes.status !== 200) throw new Error('GET /login failed');

  // 2. POST /api/auth/login (Student)
  const studentLoginRes = await fetch('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: '920421104001',
      password: 'Password@123',
    }),
  });
  const studentData = await studentLoginRes.json();
  console.log(`POST /api/auth/login (Student 920421104001): Status ${studentLoginRes.status}`, studentData.user?.name);
  if (studentLoginRes.status !== 200 || !studentData.success) throw new Error('Student login failed');

  // 3. POST /api/auth/login (Super Admin)
  const adminLoginRes = await fetch('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: 'admin',
      password: 'Password@123',
    }),
  });
  const adminData = await adminLoginRes.json();
  console.log(`POST /api/auth/login (Super Admin admin): Status ${adminLoginRes.status}`, adminData.user?.name, `Redirect: ${adminData.redirectUrl}`);
  if (adminLoginRes.status !== 200 || !adminData.success) throw new Error('Admin login failed');

  // 4. POST /api/auth/login (Faculty Mentor)
  const mentorLoginRes = await fetch('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: 'mentor.cse1',
      password: 'Password@123',
    }),
  });
  const mentorData = await mentorLoginRes.json();
  console.log(`POST /api/auth/login (Mentor mentor.cse1): Status ${mentorLoginRes.status}`, mentorData.user?.name, `Redirect: ${mentorData.redirectUrl}`);
  if (mentorLoginRes.status !== 200 || !mentorData.success) throw new Error('Mentor login failed');

  // 5. POST /api/auth/login (Watchman)
  const watchmanLoginRes = await fetch('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: 'watchman.gate1',
      password: 'Password@123',
    }),
  });
  const watchmanData = await watchmanLoginRes.json();
  console.log(`POST /api/auth/login (Watchman watchman.gate1): Status ${watchmanLoginRes.status}`, watchmanData.user?.name, `Redirect: ${watchmanData.redirectUrl}`);
  if (watchmanLoginRes.status !== 200 || !watchmanData.success) throw new Error('Watchman login failed');

  console.log('\n✔ All live HTTP endpoints and authentications against PostgreSQL passed successfully!');
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});

