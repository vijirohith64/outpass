-- =====================================================================
-- DHANALAKSHMI SRINIVASAN UNIVERSITY - DIGITAL OUTPASS MANAGEMENT SYSTEM
-- COMPLETE SUPABASE POSTGRESQL INITIALIZATION & SEEDING SCRIPT
-- =====================================================================
-- Instructions: Copy the ENTIRE contents of this file, paste into
-- Supabase Dashboard -> SQL Editor, and click RUN.
-- =====================================================================

-- PART 1: SCHEMA (TABLES, INDEXES, FOREIGN KEYS)
﻿-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "email" TEXT,
    "passwordHash" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "mobile" TEXT,
    "designation" TEXT,
    "staffId" TEXT,
    "isFirstLogin" BOOLEAN NOT NULL DEFAULT true,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "departmentId" TEXT,
    "hostelId" TEXT,
    "gateName" TEXT,
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "students" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "registerNumber" TEXT NOT NULL,
    "departmentId" TEXT NOT NULL,
    "courseId" TEXT,
    "year" TEXT NOT NULL,
    "section" TEXT NOT NULL,
    "studentMobile" TEXT NOT NULL,
    "parentMobile" TEXT NOT NULL,
    "hostelId" TEXT NOT NULL,
    "block" TEXT,
    "roomNumber" TEXT NOT NULL,
    "mentorId" TEXT NOT NULL,
    "hodId" TEXT NOT NULL,
    "deanId" TEXT,
    "photoUrl" TEXT DEFAULT '/images/default-avatar.svg',
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "students_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "departments" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "hodUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "departments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "courses" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "departmentId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "courses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hostels" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "block" TEXT,
    "gender" TEXT NOT NULL,
    "wardenId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hostels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rooms" (
    "id" TEXT NOT NULL,
    "hostelId" TEXT NOT NULL,
    "block" TEXT,
    "roomNumber" TEXT NOT NULL,
    "capacity" INTEGER NOT NULL DEFAULT 4,
    "occupied" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rooms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "outpass_requests" (
    "id" TEXT NOT NULL,
    "requestNumber" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'REGULAR_OUTPASS',
    "reason" TEXT NOT NULL,
    "destination" TEXT NOT NULL,
    "departureDate" TEXT NOT NULL,
    "departureTime" TEXT NOT NULL,
    "returnDate" TEXT NOT NULL,
    "returnTime" TEXT NOT NULL,
    "parentMobile" TEXT NOT NULL,
    "emergencyContact" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING_MENTOR',
    "currentStage" TEXT NOT NULL DEFAULT 'MENTOR',
    "rejectionReason" TEXT,
    "rejectedByRole" TEXT,
    "rejectedByName" TEXT,
    "rejectedAt" TIMESTAMP(3),
    "isOverridden" BOOLEAN NOT NULL DEFAULT false,
    "overrideReason" TEXT,
    "overriddenBy" TEXT,
    "overriddenAt" TIMESTAMP(3),
    "isDeleted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "outpass_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "outpass_approvals" (
    "id" TEXT NOT NULL,
    "outpassRequestId" TEXT NOT NULL,
    "stage" TEXT NOT NULL,
    "approverId" TEXT NOT NULL,
    "approverName" TEXT NOT NULL,
    "approverRole" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "remarks" TEXT,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "outpass_approvals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "outpass_qr_codes" (
    "id" TEXT NOT NULL,
    "outpassRequestId" TEXT NOT NULL,
    "qrPayload" TEXT NOT NULL,
    "qrCodeDataUrl" TEXT,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "isValid" BOOLEAN NOT NULL DEFAULT true,
    "scanCount" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "outpass_qr_codes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exit_records" (
    "id" TEXT NOT NULL,
    "outpassRequestId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "watchmanId" TEXT NOT NULL,
    "watchmanName" TEXT NOT NULL,
    "exitGate" TEXT NOT NULL DEFAULT 'Main Gate 1',
    "exitTimestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "remarks" TEXT,

    CONSTRAINT "exit_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "return_records" (
    "id" TEXT NOT NULL,
    "outpassRequestId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "watchmanId" TEXT NOT NULL,
    "watchmanName" TEXT NOT NULL,
    "returnGate" TEXT NOT NULL DEFAULT 'Main Gate 1',
    "returnTimestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isLate" BOOLEAN NOT NULL DEFAULT false,
    "lateDurationMinutes" INTEGER NOT NULL DEFAULT 0,
    "remarks" TEXT,

    CONSTRAINT "return_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'INFO',
    "read" BOOLEAN NOT NULL DEFAULT false,
    "link" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "userName" TEXT,
    "userRole" TEXT,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT,
    "details" TEXT,
    "affectedRecord" TEXT,
    "previousValue" TEXT,
    "updatedValue" TEXT,
    "ipAddress" TEXT DEFAULT '127.0.0.1',
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "system_settings" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "description" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "system_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_role_idx" ON "users"("role");

-- CreateIndex
CREATE INDEX "users_role_isActive_idx" ON "users"("role", "isActive");

-- CreateIndex
CREATE INDEX "users_staffId_idx" ON "users"("staffId");

-- CreateIndex
CREATE INDEX "users_departmentId_idx" ON "users"("departmentId");

-- CreateIndex
CREATE INDEX "users_hostelId_idx" ON "users"("hostelId");

-- CreateIndex
CREATE UNIQUE INDEX "students_userId_key" ON "students"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "students_registerNumber_key" ON "students"("registerNumber");

-- CreateIndex
CREATE INDEX "students_registerNumber_idx" ON "students"("registerNumber");

-- CreateIndex
CREATE INDEX "students_departmentId_idx" ON "students"("departmentId");

-- CreateIndex
CREATE INDEX "students_hostelId_idx" ON "students"("hostelId");

-- CreateIndex
CREATE INDEX "students_mentorId_idx" ON "students"("mentorId");

-- CreateIndex
CREATE INDEX "students_hodId_idx" ON "students"("hodId");

-- CreateIndex
CREATE INDEX "students_deanId_idx" ON "students"("deanId");

-- CreateIndex
CREATE INDEX "students_departmentId_year_section_idx" ON "students"("departmentId", "year", "section");

-- CreateIndex
CREATE INDEX "students_hostelId_roomNumber_idx" ON "students"("hostelId", "roomNumber");

-- CreateIndex
CREATE UNIQUE INDEX "departments_code_key" ON "departments"("code");

-- CreateIndex
CREATE UNIQUE INDEX "courses_code_key" ON "courses"("code");

-- CreateIndex
CREATE INDEX "courses_departmentId_idx" ON "courses"("departmentId");

-- CreateIndex
CREATE INDEX "hostels_wardenId_idx" ON "hostels"("wardenId");

-- CreateIndex
CREATE INDEX "rooms_hostelId_idx" ON "rooms"("hostelId");

-- CreateIndex
CREATE UNIQUE INDEX "rooms_hostelId_roomNumber_key" ON "rooms"("hostelId", "roomNumber");

-- CreateIndex
CREATE UNIQUE INDEX "outpass_requests_requestNumber_key" ON "outpass_requests"("requestNumber");

-- CreateIndex
CREATE INDEX "outpass_requests_studentId_idx" ON "outpass_requests"("studentId");

-- CreateIndex
CREATE INDEX "outpass_requests_category_idx" ON "outpass_requests"("category");

-- CreateIndex
CREATE INDEX "outpass_requests_status_idx" ON "outpass_requests"("status");

-- CreateIndex
CREATE INDEX "outpass_requests_category_status_idx" ON "outpass_requests"("category", "status");

-- CreateIndex
CREATE INDEX "outpass_requests_departureDate_idx" ON "outpass_requests"("departureDate");

-- CreateIndex
CREATE INDEX "outpass_requests_returnDate_idx" ON "outpass_requests"("returnDate");

-- CreateIndex
CREATE INDEX "outpass_requests_createdAt_idx" ON "outpass_requests"("createdAt");

-- CreateIndex
CREATE INDEX "outpass_approvals_outpassRequestId_idx" ON "outpass_approvals"("outpassRequestId");

-- CreateIndex
CREATE INDEX "outpass_approvals_approverId_idx" ON "outpass_approvals"("approverId");

-- CreateIndex
CREATE INDEX "outpass_approvals_status_idx" ON "outpass_approvals"("status");

-- CreateIndex
CREATE INDEX "outpass_approvals_stage_idx" ON "outpass_approvals"("stage");

-- CreateIndex
CREATE INDEX "outpass_approvals_outpassRequestId_stage_status_idx" ON "outpass_approvals"("outpassRequestId", "stage", "status");

-- CreateIndex
CREATE INDEX "outpass_approvals_timestamp_idx" ON "outpass_approvals"("timestamp");

-- CreateIndex
CREATE UNIQUE INDEX "outpass_qr_codes_outpassRequestId_key" ON "outpass_qr_codes"("outpassRequestId");

-- CreateIndex
CREATE UNIQUE INDEX "outpass_qr_codes_qrPayload_key" ON "outpass_qr_codes"("qrPayload");

-- CreateIndex
CREATE INDEX "outpass_qr_codes_isValid_idx" ON "outpass_qr_codes"("isValid");

-- CreateIndex
CREATE INDEX "outpass_qr_codes_expiresAt_idx" ON "outpass_qr_codes"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "exit_records_outpassRequestId_key" ON "exit_records"("outpassRequestId");

-- CreateIndex
CREATE INDEX "exit_records_studentId_idx" ON "exit_records"("studentId");

-- CreateIndex
CREATE INDEX "exit_records_watchmanId_idx" ON "exit_records"("watchmanId");

-- CreateIndex
CREATE INDEX "exit_records_exitTimestamp_idx" ON "exit_records"("exitTimestamp");

-- CreateIndex
CREATE INDEX "exit_records_exitGate_idx" ON "exit_records"("exitGate");

-- CreateIndex
CREATE UNIQUE INDEX "return_records_outpassRequestId_key" ON "return_records"("outpassRequestId");

-- CreateIndex
CREATE INDEX "return_records_studentId_idx" ON "return_records"("studentId");

-- CreateIndex
CREATE INDEX "return_records_watchmanId_idx" ON "return_records"("watchmanId");

-- CreateIndex
CREATE INDEX "return_records_returnTimestamp_idx" ON "return_records"("returnTimestamp");

-- CreateIndex
CREATE INDEX "return_records_isLate_idx" ON "return_records"("isLate");

-- CreateIndex
CREATE INDEX "return_records_returnGate_idx" ON "return_records"("returnGate");

-- CreateIndex
CREATE INDEX "notifications_userId_idx" ON "notifications"("userId");

-- CreateIndex
CREATE INDEX "notifications_userId_read_idx" ON "notifications"("userId", "read");

-- CreateIndex
CREATE INDEX "notifications_createdAt_idx" ON "notifications"("createdAt");

-- CreateIndex
CREATE INDEX "audit_logs_userId_idx" ON "audit_logs"("userId");

-- CreateIndex
CREATE INDEX "audit_logs_action_idx" ON "audit_logs"("action");

-- CreateIndex
CREATE INDEX "audit_logs_entityType_idx" ON "audit_logs"("entityType");

-- CreateIndex
CREATE INDEX "audit_logs_entityId_idx" ON "audit_logs"("entityId");

-- CreateIndex
CREATE INDEX "audit_logs_timestamp_idx" ON "audit_logs"("timestamp");

-- CreateIndex
CREATE UNIQUE INDEX "system_settings_key_key" ON "system_settings"("key");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_hostelId_fkey" FOREIGN KEY ("hostelId") REFERENCES "hostels"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "students" ADD CONSTRAINT "students_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "students" ADD CONSTRAINT "students_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "departments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "students" ADD CONSTRAINT "students_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "courses"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "students" ADD CONSTRAINT "students_hostelId_fkey" FOREIGN KEY ("hostelId") REFERENCES "hostels"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "students" ADD CONSTRAINT "students_mentorId_fkey" FOREIGN KEY ("mentorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "students" ADD CONSTRAINT "students_hodId_fkey" FOREIGN KEY ("hodId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "students" ADD CONSTRAINT "students_deanId_fkey" FOREIGN KEY ("deanId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "courses" ADD CONSTRAINT "courses_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "departments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hostels" ADD CONSTRAINT "hostels_wardenId_fkey" FOREIGN KEY ("wardenId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rooms" ADD CONSTRAINT "rooms_hostelId_fkey" FOREIGN KEY ("hostelId") REFERENCES "hostels"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outpass_requests" ADD CONSTRAINT "outpass_requests_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outpass_approvals" ADD CONSTRAINT "outpass_approvals_outpassRequestId_fkey" FOREIGN KEY ("outpassRequestId") REFERENCES "outpass_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outpass_approvals" ADD CONSTRAINT "outpass_approvals_approverId_fkey" FOREIGN KEY ("approverId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outpass_qr_codes" ADD CONSTRAINT "outpass_qr_codes_outpassRequestId_fkey" FOREIGN KEY ("outpassRequestId") REFERENCES "outpass_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exit_records" ADD CONSTRAINT "exit_records_outpassRequestId_fkey" FOREIGN KEY ("outpassRequestId") REFERENCES "outpass_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exit_records" ADD CONSTRAINT "exit_records_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exit_records" ADD CONSTRAINT "exit_records_watchmanId_fkey" FOREIGN KEY ("watchmanId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "return_records" ADD CONSTRAINT "return_records_outpassRequestId_fkey" FOREIGN KEY ("outpassRequestId") REFERENCES "outpass_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "return_records" ADD CONSTRAINT "return_records_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "return_records" ADD CONSTRAINT "return_records_watchmanId_fkey" FOREIGN KEY ("watchmanId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;



-- =====================================================================
-- PART 2: INITIAL DATA SEEDING (ON CONFLICT DO NOTHING)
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
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy45x000mawsjtp65mm2y', 'ad.admin', 'ad.studentaffairs@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'ASSISTANT_DIRECTOR', 'Dr. S. Sundararajan', '+91 94431 00002', 'Assistant Director - Academic & Student Affairs', NULL, false, true, false, NULL, NULL, NULL, NULL, '2026-11-07T19:34:22.870Z', '2026-11-07T19:34:22.870Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy467000oawsjjyowac6p', 'hod.cse', 'hod.cse@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'HOD', 'Dr. R. Kavitha', '+91 94431 00003', 'Head of Department - CSE', NULL, false, true, false, 'cmw6sy41n0000awsjucbu8tgh', NULL, NULL, NULL, '2026-11-07T19:34:22.879Z', '2026-11-07T19:34:22.879Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy46s000qawsj20a7tgkv', 'hod.ece', 'hod.ece@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'HOD', 'Dr. P. Manickam', '+91 94431 00004', 'Head of Department - ECE', NULL, false, true, false, 'cmw6sy4220001awsjzkqi5blc', NULL, NULL, NULL, '2026-11-07T19:34:22.900Z', '2026-11-07T19:34:22.900Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy474000sawsjr7tv1du1', 'mentor.cse1', 'vijayanand.cse@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'MENTOR', 'Prof. M. Vijay Anand', '+91 94431 00005', 'Assistant Professor & Faculty Mentor (CSE)', NULL, false, true, false, 'cmw6sy41n0000awsjucbu8tgh', NULL, NULL, NULL, '2026-11-07T19:34:22.913Z', '2026-11-07T19:34:22.913Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy47i000uawsjpynujxqm', 'mentor.cse2', 'deepa.cse@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'MENTOR', 'Prof. S. Deepa', '+91 94431 00006', 'Assistant Professor & Faculty Mentor (CSE)', NULL, false, true, false, 'cmw6sy41n0000awsjucbu8tgh', NULL, NULL, NULL, '2026-11-07T19:34:22.926Z', '2026-11-07T19:34:22.926Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy47q000wawsjrozawxug', 'warden.cauvery', 'warden.cauvery@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'WARDEN', 'Mr. K. Arulmurugan', '+91 94431 00007', 'Chief Hostel Warden - Cauvery Boys Hostel', NULL, false, true, false, NULL, 'cmw6sy4340007awsj37vma43h', NULL, NULL, '2026-11-07T19:34:22.934Z', '2026-11-07T19:34:22.934Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy488000yawsjpnss8jjs', 'warden.bhavani', 'warden.bhavani@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'WARDEN', 'Mrs. T. Shanthi', '+91 94431 00008', 'Resident Hostel Warden - Bhavani Girls Hostel', NULL, false, true, false, NULL, 'cmw6sy43c0008awsjxzs0uqgz', NULL, NULL, '2026-11-07T19:34:22.952Z', '2026-11-07T19:34:22.952Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy48w000zawsjlmg64miz', 'watchman.gate1', 'security.gate1@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'WATCHMAN', 'S. Palanivel', '+91 94431 00009', 'Head Security Guard', NULL, false, true, false, NULL, NULL, 'Main Gate 1 (North Gate)', NULL, '2026-11-07T19:34:22.976Z', '2026-11-07T19:34:22.976Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy4960010awsjlwbngxd7', 'watchman.gate2', 'security.gate2@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'WATCHMAN', 'M. Karuppusamy', '+91 94431 00010', 'Campus Security Officer', NULL, false, true, false, NULL, NULL, 'South Gate 2', NULL, '2026-11-07T19:34:22.986Z', '2026-11-07T19:34:22.986Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy49e0011awsj7nlr2p8e', '920421104001', 'arunkumar.s@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'STUDENT', 'ARUN KUMAR S', '+91 98401 23456', NULL, NULL, false, true, false, NULL, NULL, NULL, NULL, '2026-11-07T19:34:22.995Z', '2026-11-07T19:34:22.995Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy49y0014awsj6bvhqjmm', '920421104042', 'priyadharshini.r@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'STUDENT', 'PRIYA DHARSHINI R', '+91 98402 34567', NULL, NULL, false, true, false, NULL, NULL, NULL, NULL, '2026-11-07T19:34:23.014Z', '2026-11-07T19:34:23.014Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy4ak0017awsj4f63rwum', '920421104088', 'vishnuvardhan.k@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'STUDENT', 'VISHNU VARDHAN K', '+91 98403 45678', NULL, NULL, false, true, false, NULL, NULL, NULL, NULL, '2026-11-07T19:34:23.036Z', '2026-11-07T19:34:23.036Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy4b4001aawsjy8xq5416', '920421104015', 'divyabharathi.m@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'STUDENT', 'DIVYA BHARATHI M', '+91 98404 56789', NULL, NULL, false, true, false, NULL, NULL, NULL, NULL, '2026-11-07T19:34:23.057Z', '2026-11-07T19:34:23.057Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy4bs001dawsjcqqfyfjr', '920421104099', 'karthikraja.n@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'STUDENT', 'KARTHIK RAJA N', '+91 98405 67890', NULL, NULL, false, true, false, NULL, NULL, NULL, NULL, '2026-11-07T19:34:23.081Z', '2026-11-07T19:34:23.081Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy4cc001gawsj9h6ocqbg', '920421104033', 'harishkumar.v@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'STUDENT', 'HARISH KUMAR V', '+91 98406 78901', NULL, NULL, false, true, false, NULL, NULL, NULL, NULL, '2026-11-07T19:34:23.100Z', '2026-11-07T19:34:23.100Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "users" ("id", "username", "email", "passwordHash", "role", "name", "mobile", "designation", "staffId", "isFirstLogin", "isActive", "isDeleted", "departmentId", "hostelId", "gateName", "lastLoginAt", "createdAt", "updatedAt")
VALUES ('cmw6sy4cw001jawsjs82jo3w4', '920421104077', 'snehalatha.g@dsuniversity.ac.in', '$2a$10$3gcT4SIz3I9ILGDNk.kHZud308XeOM1gDqdtnp/lAzuDf/geivqj.', 'STUDENT', 'SNEHA LATHA G', '+91 98407 89012', NULL, NULL, false, true, false, NULL, NULL, NULL, NULL, '2026-11-07T19:34:23.120Z', '2026-11-07T19:34:23.120Z')
ON CONFLICT ("id") DO NOTHING;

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
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "students" ("id", "userId", "registerNumber", "departmentId", "courseId", "year", "section", "studentMobile", "parentMobile", "hostelId", "block", "roomNumber", "mentorId", "hodId", "deanId", "photoUrl", "isDeleted", "createdAt", "updatedAt")
VALUES ('cmw6sy4a90016awsjj2c6wqk8', 'cmw6sy49y0014awsj6bvhqjmm', '920421104042', 'cmw6sy41n0000awsjucbu8tgh', 'cmw6sy42n0004awsjs0lhngru', 'III Year', 'B', '+91 98402 34567', '+91 94442 87655', 'cmw6sy43c0008awsjxzs0uqgz', NULL, '215-A', 'cmw6sy474000sawsjr7tv1du1', 'cmw6sy467000oawsjjyowac6p', NULL, '/images/default-avatar.svg', false, '2026-11-07T19:34:23.026Z', '2026-11-07T19:34:23.026Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "students" ("id", "userId", "registerNumber", "departmentId", "courseId", "year", "section", "studentMobile", "parentMobile", "hostelId", "block", "roomNumber", "mentorId", "hodId", "deanId", "photoUrl", "isDeleted", "createdAt", "updatedAt")
VALUES ('cmw6sy4at0019awsjr2v8vmgr', 'cmw6sy4ak0017awsj4f63rwum', '920421104088', 'cmw6sy41n0000awsjucbu8tgh', 'cmw6sy42n0004awsjs0lhngru', 'II Year', 'A', '+91 98403 45678', '+91 94443 87656', 'cmw6sy4340007awsj37vma43h', NULL, '108-A', 'cmw6sy474000sawsjr7tv1du1', 'cmw6sy467000oawsjjyowac6p', NULL, '/images/default-avatar.svg', false, '2026-11-07T19:34:23.046Z', '2026-11-07T19:34:23.046Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "students" ("id", "userId", "registerNumber", "departmentId", "courseId", "year", "section", "studentMobile", "parentMobile", "hostelId", "block", "roomNumber", "mentorId", "hodId", "deanId", "photoUrl", "isDeleted", "createdAt", "updatedAt")
VALUES ('cmw6sy4bg001cawsju9qumgsk', 'cmw6sy4b4001aawsjy8xq5416', '920421104015', 'cmw6sy41n0000awsjucbu8tgh', 'cmw6sy42n0004awsjs0lhngru', 'IV Year', 'A', '+91 98404 56789', '+91 94444 87657', 'cmw6sy43c0008awsjxzs0uqgz', NULL, '218', 'cmw6sy474000sawsjr7tv1du1', 'cmw6sy467000oawsjjyowac6p', NULL, '/images/default-avatar.svg', false, '2026-11-07T19:34:23.068Z', '2026-11-07T19:34:23.068Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "students" ("id", "userId", "registerNumber", "departmentId", "courseId", "year", "section", "studentMobile", "parentMobile", "hostelId", "block", "roomNumber", "mentorId", "hodId", "deanId", "photoUrl", "isDeleted", "createdAt", "updatedAt")
VALUES ('cmw6sy4c1001fawsjhdkhwhtz', 'cmw6sy4bs001dawsjcqqfyfjr', '920421104099', 'cmw6sy41n0000awsjucbu8tgh', 'cmw6sy42n0004awsjs0lhngru', 'III Year', 'A', '+91 98405 67890', '+91 94445 87658', 'cmw6sy4340007awsj37vma43h', NULL, '101', 'cmw6sy474000sawsjr7tv1du1', 'cmw6sy467000oawsjjyowac6p', NULL, '/images/default-avatar.svg', false, '2026-11-07T19:34:23.089Z', '2026-11-07T19:34:23.089Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "students" ("id", "userId", "registerNumber", "departmentId", "courseId", "year", "section", "studentMobile", "parentMobile", "hostelId", "block", "roomNumber", "mentorId", "hodId", "deanId", "photoUrl", "isDeleted", "createdAt", "updatedAt")
VALUES ('cmw6sy4ck001iawsjqasmuwdf', 'cmw6sy4cc001gawsj9h6ocqbg', '920421104033', 'cmw6sy41n0000awsjucbu8tgh', 'cmw6sy42n0004awsjs0lhngru', 'II Year', 'B', '+91 98406 78901', '+91 94446 87659', 'cmw6sy4340007awsj37vma43h', NULL, '101', 'cmw6sy474000sawsjr7tv1du1', 'cmw6sy467000oawsjjyowac6p', NULL, '/images/default-avatar.svg', false, '2026-11-07T19:34:23.108Z', '2026-11-07T19:34:23.108Z')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "students" ("id", "userId", "registerNumber", "departmentId", "courseId", "year", "section", "studentMobile", "parentMobile", "hostelId", "block", "roomNumber", "mentorId", "hodId", "deanId", "photoUrl", "isDeleted", "createdAt", "updatedAt")
VALUES ('cmw6sy4d7001lawsjyvx8d82c', 'cmw6sy4cw001jawsjs82jo3w4', '920421104077', 'cmw6sy41n0000awsjucbu8tgh', 'cmw6sy42n0004awsjs0lhngru', 'IV Year', 'B', '+91 98407 89012', '+91 94447 87660', 'cmw6sy43c0008awsjxzs0uqgz', NULL, '310', 'cmw6sy474000sawsjr7tv1du1', 'cmw6sy467000oawsjjyowac6p', NULL, '/images/default-avatar.svg', false, '2026-11-07T19:34:23.132Z', '2026-11-07T19:34:23.132Z')
ON CONFLICT ("id") DO NOTHING;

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

