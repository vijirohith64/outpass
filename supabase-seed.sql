-- =====================================================================
-- DHANALAKSHMI SRINIVASAN UNIVERSITY - DIGITAL OUTPASS MANAGEMENT SYSTEM
-- SEED SCRIPT FOR EXISTING TABLES (INSERTS ALL 17 OFFICIAL ACCOUNTS)
-- =====================================================================
-- If your tables already exist, run this query in Supabase SQL Editor
-- to populate all users, departments, hostels, and student profiles.
-- =====================================================================

-- 1. Departments
INSERT INTO "departments" ("id", "code", "name", "hodUserId", "createdAt", "updatedAt")
VALUES ('cmw6sy41n0000awsjucbu8tgh', 'CSE', 'Computer Science & Engineering', NULL, '2026-11-07T19:34:22.715Z', '2026-11-07T19:34:22.889Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "departments" ("id", "code", "name", "hodUserId", "createdAt", "updatedAt")
VALUES ('cmw6sy4220001awsjzkqi5blc', 'ECE', 'Electronics & Communication Engineering', NULL, '2026-11-07T19:34:22.730Z', '2026-11-07T19:34:22.730Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "departments" ("id", "code", "name", "hodUserId", "createdAt", "updatedAt")
VALUES ('cmw6sy42d0002awsje4f8z9ah', 'MECH', 'Mechanical Engineering', NULL, '2026-11-07T19:34:22.742Z', '2026-11-07T19:34:22.742Z')
ON CONFLICT ("id") DO NOTHING;

-- 2. Hostels
INSERT INTO "hostels" ("id", "name", "block", "gender", "wardenId", "createdAt", "updatedAt")
VALUES ('cmw6sy4340007awsj37vma43h', 'Cauvery Boys Hostel', 'Block A & B', 'MALE', NULL, '2026-11-07T19:34:22.769Z', '2026-11-07T19:34:22.943Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "hostels" ("id", "name", "block", "gender", "wardenId", "createdAt", "updatedAt")
VALUES ('cmw6sy43c0008awsjxzs0uqgz', 'Bhavani Girls Hostel', 'Block Rose & Jasmine', 'FEMALE', NULL, '2026-11-07T19:34:22.777Z', '2026-11-07T19:34:22.964Z')
ON CONFLICT ("id") DO NOTHING;

-- 3. Courses
INSERT INTO "courses" ("id", "code", "name", "departmentId", "createdAt", "updatedAt")
VALUES ('cmw6sy42n0004awsjs0lhngru', 'BTECH-CSE', 'Bachelor of Technology in Computer Science & Engineering', 'cmw6sy41n0000awsjucbu8tgh', '2026-11-07T19:34:22.752Z', '2026-11-07T19:34:22.752Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "courses" ("id", "code", "name", "departmentId", "createdAt", "updatedAt")
VALUES ('cmw6sy42w0006awsjf3o46kfb', 'BTECH-ECE', 'Bachelor of Technology in Electronics & Communication', 'cmw6sy4220001awsjzkqi5blc', '2026-11-07T19:34:22.760Z', '2026-11-07T19:34:22.760Z')
ON CONFLICT ("id") DO NOTHING;

-- 4. Users (17 Official University Staff, Faculty & Students)
INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy45n000lawsjkvl7td6g', 'admin', 'admin@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'SUPER_ADMIN', 'Dr. K. Ramasamy', '+91 94431 00001', 'Registrar & Chief Administrator', NULL, false, true, false, NULL, NULL, NULL, NULL, '2026-11-07T19:34:22.859Z', '2026-11-07T19:34:22.859Z')
ON CONFLICT ("id") DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash", "isActive" = TRUE, "isDeleted" = FALSE;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy45x000mawsjtp65mm2y', 'ad.admin', 'ad.studentaffairs@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'ASSISTANT_DIRECTOR', 'Dr. S. Sundararajan', '+91 94431 00002', 'Assistant Director - Academic & Student Affairs', NULL, false, true, false, NULL, NULL, NULL, NULL, '2026-11-07T19:34:22.870Z', '2026-11-07T19:34:22.870Z')
ON CONFLICT ("id") DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash", "isActive" = TRUE, "isDeleted" = FALSE;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy467000oawsjjyowac6p', 'hod.cse', 'hod.cse@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'HOD', 'Dr. R. Kavitha', '+91 94431 00003', 'Head of Department - CSE', NULL, false, true, false, 'cmw6sy41n0000awsjucbu8tgh', NULL, NULL, NULL, '2026-11-07T19:34:22.879Z', '2026-11-07T19:34:22.879Z')
ON CONFLICT ("id") DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash", "isActive" = TRUE, "isDeleted" = FALSE;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy46s000qawsj20a7tgkv', 'hod.ece', 'hod.ece@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'HOD', 'Dr. P. Manickam', '+91 94431 00004', 'Head of Department - ECE', NULL, false, true, false, 'cmw6sy4220001awsjzkqi5blc', NULL, NULL, NULL, '2026-11-07T19:34:22.900Z', '2026-11-07T19:34:22.900Z')
ON CONFLICT ("id") DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash", "isActive" = TRUE, "isDeleted" = FALSE;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy474000sawsjr7tv1du1', 'mentor.cse1', 'vijayanand.cse@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'MENTOR', 'Prof. M. Vijay Anand', '+91 94431 00005', 'Assistant Professor & Faculty Mentor (CSE)', NULL, false, true, false, 'cmw6sy41n0000awsjucbu8tgh', NULL, NULL, NULL, '2026-11-07T19:34:22.913Z', '2026-11-07T19:34:22.913Z')
ON CONFLICT ("id") DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash", "isActive" = TRUE, "isDeleted" = FALSE;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy47i000uawsjpynujxqm', 'mentor.cse2', 'deepa.cse@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'MENTOR', 'Prof. S. Deepa', '+91 94431 00006', 'Assistant Professor & Faculty Mentor (CSE)', NULL, false, true, false, 'cmw6sy41n0000awsjucbu8tgh', NULL, NULL, NULL, '2026-11-07T19:34:22.926Z', '2026-11-07T19:34:22.926Z')
ON CONFLICT ("id") DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash", "isActive" = TRUE, "isDeleted" = FALSE;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy47q000wawsjrozawxug', 'warden.cauvery', 'warden.cauvery@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'WARDEN', 'Mr. K. Arulmurugan', '+91 94431 00007', 'Chief Hostel Warden - Cauvery Boys Hostel', NULL, false, true, false, NULL, 'cmw6sy4340007awsj37vma43h', NULL, NULL, '2026-11-07T19:34:22.934Z', '2026-11-07T19:34:22.934Z')
ON CONFLICT ("id") DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash", "isActive" = TRUE, "isDeleted" = FALSE;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy488000yawsjpnss8jjs', 'warden.bhavani', 'warden.bhavani@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'WARDEN', 'Mrs. T. Shanthi', '+91 94431 00008', 'Resident Hostel Warden - Bhavani Girls Hostel', NULL, false, true, false, NULL, 'cmw6sy43c0008awsjxzs0uqgz', NULL, NULL, '2026-11-07T19:34:22.952Z', '2026-11-07T19:34:22.952Z')
ON CONFLICT ("id") DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash", "isActive" = TRUE, "isDeleted" = FALSE;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy48w000zawsjlmg64miz', 'watchman.gate1', 'security.gate1@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'WATCHMAN', 'S. Palanivel', '+91 94431 00009', 'Head Security Guard', NULL, false, true, false, NULL, NULL, 'Main Gate 1 (North Gate)', NULL, '2026-11-07T19:34:22.976Z', '2026-11-07T19:34:22.976Z')
ON CONFLICT ("id") DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash", "isActive" = TRUE, "isDeleted" = FALSE;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy4960010awsjlwbngxd7', 'watchman.gate2', 'security.gate2@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'WATCHMAN', 'M. Karuppusamy', '+91 94431 00010', 'Campus Security Officer', NULL, false, true, false, NULL, NULL, 'South Gate 2', NULL, '2026-11-07T19:34:22.986Z', '2026-11-07T19:34:22.986Z')
ON CONFLICT ("id") DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash", "isActive" = TRUE, "isDeleted" = FALSE;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy49e0011awsj7nlr2p8e', '920421104001', 'arunkumar.s@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'STUDENT', 'ARUN KUMAR S', '+91 98401 23456', NULL, NULL, false, true, false, NULL, NULL, NULL, NULL, '2026-11-07T19:34:22.995Z', '2026-11-07T19:34:22.995Z')
ON CONFLICT ("id") DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash", "isActive" = TRUE, "isDeleted" = FALSE;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy49y0014awsj6bvhqjmm', '920421104042', 'priyadharshini.r@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'STUDENT', 'PRIYA DHARSHINI R', '+91 98402 34567', NULL, NULL, false, true, false, NULL, NULL, NULL, NULL, '2026-11-07T19:34:23.014Z', '2026-11-07T19:34:23.014Z')
ON CONFLICT ("id") DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash", "isActive" = TRUE, "isDeleted" = FALSE;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy4ak0017awsj4f63rwum', '920421104088', 'vishnuvardhan.k@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'STUDENT', 'VISHNU VARDHAN K', '+91 98403 45678', NULL, NULL, false, true, false, NULL, NULL, NULL, NULL, '2026-11-07T19:34:23.036Z', '2026-11-07T19:34:23.036Z')
ON CONFLICT ("id") DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash", "isActive" = TRUE, "isDeleted" = FALSE;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy4b4001aawsjy8xq5416', '920421104015', 'divyabharathi.m@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'STUDENT', 'DIVYA BHARATHI M', '+91 98404 56789', NULL, NULL, false, true, false, NULL, NULL, NULL, NULL, '2026-11-07T19:34:23.057Z', '2026-11-07T19:34:23.057Z')
ON CONFLICT ("id") DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash", "isActive" = TRUE, "isDeleted" = FALSE;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy4bs001dawsjcqqfyfjr', '920421104099', 'karthikraja.n@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'STUDENT', 'KARTHIK RAJA N', '+91 98405 67890', NULL, NULL, false, true, false, NULL, NULL, NULL, NULL, '2026-11-07T19:34:23.081Z', '2026-11-07T19:34:23.081Z')
ON CONFLICT ("id") DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash", "isActive" = TRUE, "isDeleted" = FALSE;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy4cc001gawsj9h6ocqbg', '920421104033', 'harishkumar.v@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'STUDENT', 'HARISH KUMAR V', '+91 98406 78901', NULL, NULL, false, true, false, NULL, NULL, NULL, NULL, '2026-11-07T19:34:23.100Z', '2026-11-07T19:34:23.100Z')
ON CONFLICT ("id") DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash", "isActive" = TRUE, "isDeleted" = FALSE;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy4cw001jawsjs82jo3w4', '920421104077', 'snehalatha.g@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'STUDENT', 'SNEHA LATHA G', '+91 98407 89012', NULL, NULL, false, true, false, NULL, NULL, NULL, NULL, '2026-11-07T19:34:23.120Z', '2026-11-07T19:34:23.120Z')
ON CONFLICT ("id") DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash", "isActive" = TRUE, "isDeleted" = FALSE;

UPDATE "hostels" SET "wardenId" = 'cmw6sy47q000wawsjrozawxug' WHERE "id" = 'cmw6sy4340007awsj37vma43h';
UPDATE "hostels" SET "wardenId" = 'cmw6sy488000yawsjpnss8jjs' WHERE "id" = 'cmw6sy43c0008awsjxzs0uqgz';
UPDATE "departments" SET "hodUserId" = 'cmw6sy467000oawsjjyowac6p' WHERE "id" = 'cmw6sy41n0000awsjucbu8tgh';

-- 5. Hostel Rooms
INSERT INTO "rooms" ("id", "hostelId", "block", "roomNumber", "capacity", "occupied", "createdAt", "updatedAt")
VALUES ('cmw6sy43o000aawsjueyhp697', 'cmw6sy4340007awsj37vma43h', 'A', '101', 4, 3, '2026-11-07T19:34:22.789Z', '2026-11-07T19:34:22.789Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "rooms" ("id", "hostelId", "block", "roomNumber", "capacity", "occupied", "createdAt", "updatedAt")
VALUES ('cmw6sy43z000cawsj134ka1op', 'cmw6sy4340007awsj37vma43h', 'A', '108-A', 4, 4, '2026-11-07T19:34:22.800Z', '2026-11-07T19:34:22.800Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "rooms" ("id", "hostelId", "block", "roomNumber", "capacity", "occupied", "createdAt", "updatedAt")
VALUES ('cmw6sy44a000eawsj4mcuowom', 'cmw6sy4340007awsj37vma43h', 'B', '304-B', 3, 2, '2026-11-07T19:34:22.811Z', '2026-11-07T19:34:22.811Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "rooms" ("id", "hostelId", "block", "roomNumber", "capacity", "occupied", "createdAt", "updatedAt")
VALUES ('cmw6sy44n000gawsjzl3chzo7', 'cmw6sy43c0008awsjxzs0uqgz', 'Rose', '215-A', 3, 3, '2026-11-07T19:34:22.823Z', '2026-11-07T19:34:22.823Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "rooms" ("id", "hostelId", "block", "roomNumber", "capacity", "occupied", "createdAt", "updatedAt")
VALUES ('cmw6sy44z000iawsjyp3pcm9i', 'cmw6sy43c0008awsjxzs0uqgz', 'Rose', '218', 3, 1, '2026-11-07T19:34:22.835Z', '2026-11-07T19:34:22.835Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "rooms" ("id", "hostelId", "block", "roomNumber", "capacity", "occupied", "createdAt", "updatedAt")
VALUES ('cmw6sy45a000kawsjhdcy0z91', 'cmw6sy43c0008awsjxzs0uqgz', 'Jasmine', '310', 4, 2, '2026-11-07T19:34:22.846Z', '2026-11-07T19:34:22.846Z')
ON CONFLICT ("id") DO NOTHING;

-- 6. Student Profiles
INSERT INTO "students" ("id", "userId", "registerNumber", "departmentId", "courseId", "year", "section", "studentMobile", "parentMobile", "hostelId", "block", "roomNumber", "mentorId", "hodId", "deanId", "photoUrl", "isDeleted", "createdAt", "updatedAt")
VALUES ('cmw6sy49n0013awsjlocp9uwm', 'cmw6sy49e0011awsj7nlr2p8e', '920421104001', 'cmw6sy41n0000awsjucbu8tgh', 'cmw6sy42n0004awsjs0lhngru', 'III Year', 'A', '+91 98401 23456', '+91 94441 87654', 'cmw6sy4340007awsj37vma43h', NULL, '304-B', 'cmw6sy474000sawsjr7tv1du1', 'cmw6sy467000oawsjjyowac6p', NULL, '/images/default-avatar.svg', false, '2026-11-07T19:34:23.003Z', '2026-11-07T19:34:23.003Z')
ON CONFLICT ("id") DO UPDATE SET "registerNumber" = EXCLUDED."registerNumber", "isDeleted" = FALSE;

INSERT INTO "students" ("id", "userId", "registerNumber", "departmentId", "courseId", "year", "section", "studentMobile", "parentMobile", "hostelId", "block", "roomNumber", "mentorId", "hodId", "deanId", "photoUrl", "isDeleted", "createdAt", "updatedAt")
VALUES ('cmw6sy4a90016awsjj2c6wqk8', 'cmw6sy49y0014awsj6bvhqjmm', '920421104042', 'cmw6sy41n0000awsjucbu8tgh', 'cmw6sy42n0004awsjs0lhngru', 'III Year', 'B', '+91 98402 34567', '+91 94442 87655', 'cmw6sy43c0008awsjxzs0uqgz', NULL, '215-A', 'cmw6sy474000sawsjr7tv1du1', 'cmw6sy467000oawsjjyowac6p', NULL, '/images/default-avatar.svg', false, '2026-11-07T19:34:23.026Z', '2026-11-07T19:34:23.026Z')
ON CONFLICT ("id") DO UPDATE SET "registerNumber" = EXCLUDED."registerNumber", "isDeleted" = FALSE;

INSERT INTO "students" ("id", "userId", "registerNumber", "departmentId", "courseId", "year", "section", "studentMobile", "parentMobile", "hostelId", "block", "roomNumber", "mentorId", "hodId", "deanId", "photoUrl", "isDeleted", "createdAt", "updatedAt")
VALUES ('cmw6sy4at0019awsjr2v8vmgr', 'cmw6sy4ak0017awsj4f63rwum', '920421104088', 'cmw6sy41n0000awsjucbu8tgh', 'cmw6sy42n0004awsjs0lhngru', 'II Year', 'A', '+91 98403 45678', '+91 94443 87656', 'cmw6sy4340007awsj37vma43h', NULL, '108-A', 'cmw6sy474000sawsjr7tv1du1', 'cmw6sy467000oawsjjyowac6p', NULL, '/images/default-avatar.svg', false, '2026-11-07T19:34:23.046Z', '2026-11-07T19:34:23.046Z')
ON CONFLICT ("id") DO UPDATE SET "registerNumber" = EXCLUDED."registerNumber", "isDeleted" = FALSE;

INSERT INTO "students" ("id", "userId", "registerNumber", "departmentId", "courseId", "year", "section", "studentMobile", "parentMobile", "hostelId", "block", "roomNumber", "mentorId", "hodId", "deanId", "photoUrl", "isDeleted", "createdAt", "updatedAt")
VALUES ('cmw6sy4bg001cawsju9qumgsk', 'cmw6sy4b4001aawsjy8xq5416', '920421104015', 'cmw6sy41n0000awsjucbu8tgh', 'cmw6sy42n0004awsjs0lhngru', 'IV Year', 'A', '+91 98404 56789', '+91 94444 87657', 'cmw6sy43c0008awsjxzs0uqgz', NULL, '218', 'cmw6sy474000sawsjr7tv1du1', 'cmw6sy467000oawsjjyowac6p', NULL, '/images/default-avatar.svg', false, '2026-11-07T19:34:23.068Z', '2026-11-07T19:34:23.068Z')
ON CONFLICT ("id") DO UPDATE SET "registerNumber" = EXCLUDED."registerNumber", "isDeleted" = FALSE;

INSERT INTO "students" ("id", "userId", "registerNumber", "departmentId", "courseId", "year", "section", "studentMobile", "parentMobile", "hostelId", "block", "roomNumber", "mentorId", "hodId", "deanId", "photoUrl", "isDeleted", "createdAt", "updatedAt")
VALUES ('cmw6sy4c1001fawsjhdkhwhtz', 'cmw6sy4bs001dawsjcqqfyfjr', '920421104099', 'cmw6sy41n0000awsjucbu8tgh', 'cmw6sy42n0004awsjs0lhngru', 'III Year', 'A', '+91 98405 67890', '+91 94445 87658', 'cmw6sy4340007awsj37vma43h', NULL, '101', 'cmw6sy474000sawsjr7tv1du1', 'cmw6sy467000oawsjjyowac6p', NULL, '/images/default-avatar.svg', false, '2026-11-07T19:34:23.089Z', '2026-11-07T19:34:23.089Z')
ON CONFLICT ("id") DO UPDATE SET "registerNumber" = EXCLUDED."registerNumber", "isDeleted" = FALSE;

INSERT INTO "students" ("id", "userId", "registerNumber", "departmentId", "courseId", "year", "section", "studentMobile", "parentMobile", "hostelId", "block", "roomNumber", "mentorId", "hodId", "deanId", "photoUrl", "isDeleted", "createdAt", "updatedAt")
VALUES ('cmw6sy4ck001iawsjqasmuwdf', 'cmw6sy4cc001gawsj9h6ocqbg', '920421104033', 'cmw6sy41n0000awsjucbu8tgh', 'cmw6sy42n0004awsjs0lhngru', 'II Year', 'B', '+91 98406 78901', '+91 94446 87659', 'cmw6sy4340007awsj37vma43h', NULL, '101', 'cmw6sy474000sawsjr7tv1du1', 'cmw6sy467000oawsjjyowac6p', NULL, '/images/default-avatar.svg', false, '2026-11-07T19:34:23.108Z', '2026-11-07T19:34:23.108Z')
ON CONFLICT ("id") DO UPDATE SET "registerNumber" = EXCLUDED."registerNumber", "isDeleted" = FALSE;

INSERT INTO "students" ("id", "userId", "registerNumber", "departmentId", "courseId", "year", "section", "studentMobile", "parentMobile", "hostelId", "block", "roomNumber", "mentorId", "hodId", "deanId", "photoUrl", "isDeleted", "createdAt", "updatedAt")
VALUES ('cmw6sy4d7001lawsjyvx8d82c', 'cmw6sy4cw001jawsjs82jo3w4', '920421104077', 'cmw6sy41n0000awsjucbu8tgh', 'cmw6sy42n0004awsjs0lhngru', 'IV Year', 'B', '+91 98407 89012', '+91 94447 87660', 'cmw6sy43c0008awsjxzs0uqgz', NULL, '310', 'cmw6sy474000sawsjr7tv1du1', 'cmw6sy467000oawsjjyowac6p', NULL, '/images/default-avatar.svg', false, '2026-11-07T19:34:23.132Z', '2026-11-07T19:34:23.132Z')
ON CONFLICT ("id") DO UPDATE SET "registerNumber" = EXCLUDED."registerNumber", "isDeleted" = FALSE;

-- 7. System Settings
INSERT INTO "system_settings" ("id", "key", "value", "description", "updatedAt")
VALUES ('cmw6sy4l7003mawsjg5exwu8l', 'APPROVAL_FLOW', 'STUDENT -> MENTOR -> HOD -> ASSISTANT_DIRECTOR -> WARDEN -> WATCHMAN_GATE', 'Mandatory sequential approval pipeline for outpasses', NOW())
ON CONFLICT ("key") DO UPDATE SET "value" = EXCLUDED."value", "updatedAt" = NOW();

INSERT INTO "system_settings" ("id", "key", "value", "description", "updatedAt")
VALUES ('cmw6sy4ma003nawsjs36k354l', 'MAX_OUTPASS_DURATION_DAYS', '7', 'Maximum allowable outpass duration without special syndicate approval', NOW())
ON CONFLICT ("key") DO UPDATE SET "value" = EXCLUDED."value", "updatedAt" = NOW();

INSERT INTO "system_settings" ("id", "key", "value", "description", "updatedAt")
VALUES ('cmw6sy4mp003oawsjwj3g6kse', 'HOSTEL_CURFEW_TIME', '20:30', 'Standard campus reporting time for return passes', NOW())
ON CONFLICT ("key") DO UPDATE SET "value" = EXCLUDED."value", "updatedAt" = NOW();

INSERT INTO "system_settings" ("id", "key", "value", "description", "updatedAt")
VALUES ('cmw6sy4n7003pawsj2hqfu3it', 'REQUIRE_PARENT_CONSENT_FOR_WEEKEND', 'true', 'Require mentors to log parent confirmation before approval', NOW())
ON CONFLICT ("key") DO UPDATE SET "value" = EXCLUDED."value", "updatedAt" = NOW();

INSERT INTO "system_settings" ("id", "key", "value", "description", "updatedAt")
VALUES ('cmw6sy4nk003qawsjebv20j6x', 'EMERGENCY_ALERTS_ENABLED', 'true', 'Send immediate alert on overdue returns past midnight', NOW())
ON CONFLICT ("key") DO UPDATE SET "value" = EXCLUDED."value", "updatedAt" = NOW();

