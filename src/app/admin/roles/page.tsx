import React from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import {
  ShieldAlert,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Users,
  GraduationCap,
  Building,
  Award,
  ShieldCheck,
  QrCode,
  Shield,
} from 'lucide-react';

export default async function AdminRolesPage() {
  const user = await getCurrentUser();

  if (!user || user.role !== 'SUPER_ADMIN') {
    redirect('/login');
  }

  // Count users per role
  const [
    studentCount,
    mentorCount,
    hodCount,
    adCount,
    wardenCount,
    watchmanCount,
    adminCount,
  ] = await Promise.all([
    prisma.user.count({ where: { role: 'STUDENT', isDeleted: false } }),
    prisma.user.count({ where: { role: 'MENTOR', isDeleted: false } }),
    prisma.user.count({ where: { role: 'HOD', isDeleted: false } }),
    prisma.user.count({ where: { role: 'ASSISTANT_DIRECTOR', isDeleted: false } }),
    prisma.user.count({ where: { role: 'WARDEN', isDeleted: false } }),
    prisma.user.count({ where: { role: 'WATCHMAN', isDeleted: false } }),
    prisma.user.count({ where: { role: 'SUPER_ADMIN', isDeleted: false } }),
  ]);

  const roles = [
    {
      id: 'STUDENT',
      name: 'Student',
      icon: GraduationCap,
      count: studentCount,
      color: 'bg-blue-100 text-blue-900',
      description: 'Undergraduate and postgraduate hostel residents with credentials to apply for Day Pass or Regular Outpasses and download digitally signed passes.',
      permissions: {
        applyOutpass: true,
        viewOwnStatus: true,
        downloadPdf: true,
        approveMentor: false,
        approveHOD: false,
        approveAD: false,
        approveWarden: false,
        gateScanning: false,
        adminOverrides: false,
        userManagement: false,
      },
    },
    {
      id: 'MENTOR',
      name: 'Faculty Mentor',
      icon: Users,
      count: mentorCount,
      color: 'bg-emerald-100 text-emerald-900',
      description: 'First-line academic authority assigned to cohorts of students. Can approve or reject requests for both Day Pass and Regular Outpass.',
      permissions: {
        applyOutpass: false,
        viewOwnStatus: false,
        downloadPdf: true,
        approveMentor: true,
        approveHOD: false,
        approveAD: false,
        approveWarden: false,
        gateScanning: false,
        adminOverrides: false,
        userManagement: false,
      },
    },
    {
      id: 'HOD',
      name: 'Head of Department (HOD)',
      icon: Building,
      count: hodCount,
      color: 'bg-purple-100 text-purple-900',
      description: 'Departmental executive authority. Reviews and sanctions Regular Outpasses after mentor approval. Day Passes automatically bypass this tier.',
      permissions: {
        applyOutpass: false,
        viewOwnStatus: false,
        downloadPdf: true,
        approveMentor: false,
        approveHOD: true,
        approveAD: false,
        approveWarden: false,
        gateScanning: false,
        adminOverrides: false,
        userManagement: false,
      },
    },
    {
      id: 'ASSISTANT_DIRECTOR',
      name: 'Assistant Director (AD)',
      icon: Award,
      count: adCount,
      color: 'bg-amber-100 text-amber-900',
      description: 'Central university directorate authority. Sanctions university-wide overnight and multi-day leaves. Day Passes bypass this tier.',
      permissions: {
        applyOutpass: false,
        viewOwnStatus: false,
        downloadPdf: true,
        approveMentor: false,
        approveHOD: false,
        approveAD: true,
        approveWarden: false,
        gateScanning: false,
        adminOverrides: false,
        userManagement: false,
      },
    },
    {
      id: 'WARDEN',
      name: 'Hostel Warden',
      icon: ShieldCheck,
      count: wardenCount,
      color: 'bg-teal-100 text-teal-900',
      description: 'Residential campus exit authority. Performs final exit clearance and cryptographic QR token generation for both Day Pass and Regular Outpasses.',
      permissions: {
        applyOutpass: false,
        viewOwnStatus: false,
        downloadPdf: true,
        approveMentor: false,
        approveHOD: false,
        approveAD: false,
        approveWarden: true,
        gateScanning: false,
        adminOverrides: false,
        userManagement: false,
      },
    },
    {
      id: 'WATCHMAN',
      name: 'Security Watchman',
      icon: QrCode,
      count: watchmanCount,
      color: 'bg-slate-100 text-slate-900',
      description: 'Campus perimeter security at gates. Scans dynamic QR codes with live camera, enforces category-specific approval rules, logs exits and returns.',
      permissions: {
        applyOutpass: false,
        viewOwnStatus: false,
        downloadPdf: false,
        approveMentor: false,
        approveHOD: false,
        approveAD: false,
        approveWarden: false,
        gateScanning: true,
        adminOverrides: false,
        userManagement: false,
      },
    },
    {
      id: 'SUPER_ADMIN',
      name: 'Super Admin',
      icon: Shield,
      count: adminCount,
      color: 'bg-[#4A151B] text-[#D4AF37]',
      description: 'Full administrative control of system settings, bulk user provisioning, emergency overrides, live campus radar, and compliance audit trail.',
      permissions: {
        applyOutpass: true,
        viewOwnStatus: true,
        downloadPdf: true,
        approveMentor: true,
        approveHOD: true,
        approveAD: true,
        approveWarden: true,
        gateScanning: true,
        adminOverrides: true,
        userManagement: true,
      },
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
      <Navbar user={user} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar user={user} />

        <main className="flex-1 p-4 sm:p-8 space-y-6 overflow-y-auto">
          {/* Top Bar */}
          <div className="flex items-center justify-between">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A151B] hover:text-[#C5A059] transition"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Dashboard
            </Link>
            <span className="text-xs font-serif text-[#8C7E6F]">
              DHANALAKSHMI SRINIVASAN UNIVERSITY
            </span>
          </div>

          <div className="bg-white rounded-2xl border-2 border-[#C5A059] p-6 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF6F0] border border-[#DEC48E] text-[#4A151B] text-[11px] font-bold uppercase tracking-wider mb-2">
                <ShieldAlert className="w-3.5 h-3.5 text-[#C5A059]" />
                Role-Based Access Control (RBAC) Engine
              </div>
              <h1 className="text-xl sm:text-2xl font-serif font-black text-[#4A151B]">
                Role & Permission Matrix
              </h1>
              <p className="text-xs text-[#6B5E51] mt-0.5">
                Overview of security permissions, functional access boundaries, and assigned user headcounts across all university tiers
              </p>
            </div>
          </div>

          {/* Role Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {roles.map((r) => {
              const Icon = r.icon;
              return (
                <div
                  key={r.id}
                  className="bg-white p-5 rounded-2xl border border-[#EBE0CD] shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className={`p-2.5 rounded-xl ${r.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-[#FAF8F5] border border-[#DEC48E] text-[11px] font-bold text-[#4A151B]">
                        {r.count} Users
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-[#4A151B]">{r.name}</h3>
                    <p className="text-[11px] text-[#6B5E51] mt-1 line-clamp-3">
                      {r.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#F5EFE4] text-[10px] text-[#8C7E6F] font-mono">
                    ROLE_ID: {r.id}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Matrix Table */}
          <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm space-y-4">
            <h3 className="text-base font-serif font-bold text-[#4A151B]">
              Comprehensive Authority Permission Matrix
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF8F5] text-[#8C7E6F] uppercase text-[10px] font-bold border-b border-[#EBE0CD]">
                  <tr>
                    <th className="p-3">Security Permission</th>
                    {roles.map((r) => (
                      <th key={r.id} className="p-3 text-center">{r.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5EFE4]">
                  <tr>
                    <td className="p-3 font-semibold text-[#4A151B]">Apply for Outpasses (Day/Regular)</td>
                    {roles.map((r) => (
                      <td key={r.id} className="p-3 text-center">
                        {r.permissions.applyOutpass ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 mx-auto" />
                        ) : (
                          <XCircle className="w-4 h-4 text-slate-300 mx-auto" />
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-[#4A151B]">Faculty Mentor Signoff</td>
                    {roles.map((r) => (
                      <td key={r.id} className="p-3 text-center">
                        {r.permissions.approveMentor ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 mx-auto" />
                        ) : (
                          <XCircle className="w-4 h-4 text-slate-300 mx-auto" />
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-[#4A151B]">Department Head (HOD) Signoff</td>
                    {roles.map((r) => (
                      <td key={r.id} className="p-3 text-center">
                        {r.permissions.approveHOD ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 mx-auto" />
                        ) : (
                          <XCircle className="w-4 h-4 text-slate-300 mx-auto" />
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-[#4A151B]">Assistant Director (AD) Sanction</td>
                    {roles.map((r) => (
                      <td key={r.id} className="p-3 text-center">
                        {r.permissions.approveAD ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 mx-auto" />
                        ) : (
                          <XCircle className="w-4 h-4 text-slate-300 mx-auto" />
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-[#4A151B]">Hostel Warden Clearance & QR Issuance</td>
                    {roles.map((r) => (
                      <td key={r.id} className="p-3 text-center">
                        {r.permissions.approveWarden ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 mx-auto" />
                        ) : (
                          <XCircle className="w-4 h-4 text-slate-300 mx-auto" />
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-[#4A151B]">Campus Gate Camera QR Scanning</td>
                    {roles.map((r) => (
                      <td key={r.id} className="p-3 text-center">
                        {r.permissions.gateScanning ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 mx-auto" />
                        ) : (
                          <XCircle className="w-4 h-4 text-slate-300 mx-auto" />
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-[#4A151B]">Administrative Workflow Overrides</td>
                    {roles.map((r) => (
                      <td key={r.id} className="p-3 text-center">
                        {r.permissions.adminOverrides ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 mx-auto" />
                        ) : (
                          <XCircle className="w-4 h-4 text-slate-300 mx-auto" />
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-[#4A151B]">Bulk Provisioning & User Control</td>
                    {roles.map((r) => (
                      <td key={r.id} className="p-3 text-center">
                        {r.permissions.userManagement ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 mx-auto" />
                        ) : (
                          <XCircle className="w-4 h-4 text-slate-300 mx-auto" />
                        )}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

