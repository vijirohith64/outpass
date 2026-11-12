# DHANALAKSHMI SRINIVASAN UNIVERSITY (DSU)
## DIGITAL OUTPASS MANAGEMENT SYSTEM

Official digital outpass, campus movement tracking, and QR-verified gate clearance management portal for **Dhanalakshmi Srinivasan University**, Samayapuram, Tiruchirappalli, Tamil Nadu.

---

## 🏛️ Project Overview

In Dhanalakshmi Srinivasan University, students previously had to obtain physical signatures on paper letters from multiple university authorities before leaving the campus:
1. Student drafted an outpass letter.
2. Mentor signed.
3. HOD signed.
4. Assistant Director (AD) sanctioned.
5. Hostel Warden verified and signed exit clearance.
6. Campus Watchman inspected the letter at the gate before allowing exit.

This portal completely converts the manual paper process into a **secure, auditable, multi-tiered digital approval workflow** ending in an encrypted, live-verifiable QR-coded Digital Outpass.

---

## 🌟 Key Features

1. **Official University Branding & Theme**:
   - DSU Crest logo proudly featured on login portal, dashboards, certificates, printable passes, and reports.
   - Professional university palette: Deep Royal Maroon (`#4A151B`), University Gold (`#C5A059`), and Subtle Warm Alabaster (`#FAF8F5`).

2. **All 7 Dedicated Role Dashboards**:
   - 🎓 **Student**: Apply online 24/7, auto-filled academic info, real-time approval tracker, digital pass download with QR code, and outpass history.
   - 👨‍🏫 **Faculty Mentor**: Review requests from assigned mentees, telephonic parent verification, approve or reject with mandatory reason.
   - 🏛️ **Head of Department (HOD)**: Department-wide requests, mentor approval verification, approve or reject with mandatory reason.
   - 🎖️ **Assistant Director (AD)**: Directorate academic sanctions, review prior mentor & HOD approvals with timestamps, sanction to hostel warden.
   - 🏢 **Hostel Warden**: Hostel exit clearance, resident room checks, approve to generate unique cryptographic QR code and notify student and gate security.
   - 🛡️ **Watchman / Campus Gate Security**: Mobile-optimized camera QR scanner + manual ID fallback.
     - **GREEN BUTTON: ALLOW EXIT** (records gate exit timestamp, updates to `OUTSIDE_CAMPUS`).
     - **BLUE BUTTON: MARK AS RETURNED** (records return timestamp, calculates if overdue).
   - ⚡ **Super Admin**: Complete university control — manage staff & faculty, college-created student accounts, permanent mentor/HOD/hostel assignments, department & hostel blocks, system timing & curfew settings, and Excel/PDF reporting.

3. **College-Created Student Accounts**:
   - Students cannot self-register.
   - Accounts are provisioned by the Super Admin with assigned Mentor, HOD, Hostel, and Warden.
   - Initial temporary password with mandatory password change on first login.

4. **Cryptographic QR Code & Digital Outpass PDF**:
   - High-contrast 2D QR code with non-guessable cryptographic tokens (`DSU_SEC_...`).
   - Official university crest, verifiable digital approval trail, printable pass and instant PDF download.

5. **Live In-App Notification System**:
   - Real-time notification bell with unread badge for students upon approval/rejection at each stage.
   - Staff alerts when an outpass requires their immediate review or when a student exits/returns.

6. **1-Click Demo Account Switcher**:
   - Switch effortlessly between all 7 roles at any time via the top header bar for fast demonstration.

---

## 🔑 Demo Account Credentials

| Role | Username / Staff ID | Password | Notes |
| :--- | :--- | :--- | :--- |
| **Student** | `920421104001` | `Password@123` | Arun Kumar S (III Yr CSE, Active QR Pass) |
| **Faculty Mentor** | `mentor.cse1` | `Password@123` | Prof. M. Vijay Anand (CSE Dept) |
| **HOD** | `hod.cse` | `Password@123` | Dr. R. Kavitha (Head of Dept, CSE) |
| **Assistant Director** | `ad.admin` | `Password@123` | Dr. S. Sundararajan (Student Affairs) |
| **Hostel Warden** | `warden.cauvery` | `Password@123` | Mr. K. Arulmurugan (Cauvery Boys Hostel) |
| **Gate Watchman** | `watchman.gate1` | `Password@123` | S. Palanivel (Main Gate 1 North Post) |
| **Super Admin** | `admin` | `Password@123` | Dr. K. Ramasamy (Registrar & Admin) |

---

## 🛠️ Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS with custom DSU university theme
- **Database & ORM**: PostgreSQL compatible schema with Prisma ORM
- **Authentication**: JWT session tokens via `jose`, password hashing via `bcryptjs`
- **QR Engine**: `qrcode` generator + `html5-qrcode` mobile camera scanner
- **Document Export**: PDF printable stylesheets + CSV Excel reporting engine

---

## 🚀 Setup & Installation

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Database Configuration
By default, the project runs out of the box with zero external configuration using SQLite (`file:./dev.db`).

For **PostgreSQL** in production:
1. Update `.env`:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/dsu_outpass?schema=public"
   ```
2. Copy `prisma/schema.postgresql.prisma` to `prisma/schema.prisma`.
3. Push schema:
   ```bash
   pnpm exec prisma db push
   ```

### 3. Seed Database
Seed the database with sample departments, hostels, users, and multi-stage outpasses:
```bash
node prisma/seed.js
```

### 4. Run Development Server
```bash
pnpm exec next dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔒 Security & University Compliance

- **No Self-Registration**: Prevents arbitrary student accounts.
- **Single-Use Pass**: An approved QR code can only be used for one exit and one return.
- **Role Isolation**: Mentors can only act on their mentees; HODs only on their department; Watchmen cannot bypass approvals.
- **Tamper Evident**: Digital timestamps and approver user IDs are permanently recorded in the database and displayed on the pass.

