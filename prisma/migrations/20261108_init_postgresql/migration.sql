-- CreateTable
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

