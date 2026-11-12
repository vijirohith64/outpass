import React from 'react';
import { redirect } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import StatusBadge from '@/components/StatusBadge';
import AdminDashboardOverview from './AdminDashboardOverview';
import {
  Users,
  GraduationCap,
  Building,
  ShieldCheck,
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  LogOut,
  Settings,
  BarChart3,
  UserPlus,
} from 'lucide-react';

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();

  if (!user || user.role !== 'SUPER_ADMIN') {
    redirect('/login');
  }

  const [
    totalStudents,
    totalFaculty,
    totalDepartments,
    totalHostels,
    totalOutpasses,
    pendingOutpasses,
    currentlyOutside,
    rejectedCount,
    recentOutpasses,
    recentAudits,
  ] = await Promise.all([
    prisma.student.count(),
    prisma.user.count({ where: { role: { not: 'STUDENT' } } }),
    prisma.department.count(),
    prisma.hostel.count(),
    prisma.outpassRequest.count(),
    prisma.outpassRequest.count({
      where: {
        status: { in: ['PENDING_MENTOR', 'PENDING_HOD', 'PENDING_AD', 'PENDING_WARDEN'] },
      },
    }),
    prisma.outpassRequest.count({ where: { status: 'OUTSIDE_CAMPUS' } }),
    prisma.outpassRequest.count({ where: { status: 'REJECTED' } }),
    prisma.outpassRequest.findMany({
      take: 6,
      orderBy: { createdAt: 'desc' },
      include: {
        student: { include: { user: true, department: true } },
      },
    }),
    prisma.auditLog.findMany({
      take: 6,
      orderBy: { timestamp: 'desc' },
    }),
  ]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
      <Navbar user={user} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar user={user} />

        <main className="flex-1 p-4 sm:p-8 space-y-8 overflow-y-auto">
          {/* Header Card */}
          <div className="bg-white rounded-2xl border-2 border-[#C5A059] p-6 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF6F0] border border-[#DEC48E] text-[#4A151B] text-[11px] font-bold uppercase tracking-wider mb-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C5A059]" />
                Super Administrative Console
              </div>
              <h1 className="text-xl sm:text-2xl font-serif font-black text-[#4A151B]">
                Welcome, {user.name}
              </h1>
              <p className="text-xs text-[#6B5E51] mt-0.5">
                {user.designation || 'Registrar & Chief Administrator'} • Dhanalakshmi Srinivasan University
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/admin/students"
                className="px-4 py-2.5 bg-[#4A151B] hover:bg-[#360E13] text-white rounded-xl text-xs font-bold shadow transition flex items-center gap-1.5"
              >
                <UserPlus className="w-4 h-4 text-[#D4AF37]" />
                Add Student
              </Link>
              <Link
                href="/admin/reports"
                className="px-4 py-2.5 bg-[#FAF6F0] hover:bg-[#F5EDDC] text-[#4A151B] border border-[#DEC48E] rounded-xl text-xs font-bold transition flex items-center gap-1.5"
              >
                <BarChart3 className="w-4 h-4 text-[#C5A059]" />
                Reports
              </Link>
            </div>
          </div>

          {/* Comprehensive Real-Time Analytics & Charts Suite */}
          <AdminDashboardOverview />

          {/* Outpass Status Breakdown & Management Shortcuts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-serif font-bold text-[#4A151B]">
                  Recent University Outpass Transactions
                </h3>
                <Link href="/admin/reports" className="text-xs font-bold text-[#C5A059] hover:underline">
                  Full Reports
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF8F5] text-[#8C7E6F] uppercase text-[10px] font-bold border-b border-[#EBE0CD]">
                    <tr>
                      <th className="p-3">Student</th>
                      <th className="p-3">Outpass ID</th>
                      <th className="p-3">Destination</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">View</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5EFE4]">
                    {recentOutpasses.map((op) => (
                      <tr key={op.id} className="hover:bg-[#FAF8F5]">
                        <td className="p-3">
                          <span className="font-bold text-[#4A151B] block">{op.student?.user?.name}</span>
                          <span className="text-[10px] text-[#786C5E] font-mono">{op.student?.registerNumber}</span>
                        </td>
                        <td className="p-3 font-mono font-bold text-[#4A151B]">{op.requestNumber}</td>
                        <td className="p-3 font-medium text-[#2D1810]">{op.destination}</td>
                        <td className="p-3"><StatusBadge status={op.status} /></td>
                        <td className="p-3 text-right">
                          <Link
                            href={`/student/outpass/${op.requestNumber}`}
                            className="px-2.5 py-1 bg-[#FAF6F0] hover:bg-[#F5EDDC] text-[#4A151B] border border-[#DEC48E] rounded text-xs font-bold"
                          >
                            Pass
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Live Security Audit Trail */}
            <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm space-y-4">
              <h3 className="text-base font-serif font-bold text-[#4A151B]">
                Live Security Audit Log
              </h3>
              <p className="text-xs text-[#6B5E51]">
                Real-time transactions recorded in system audit log
              </p>

              <div className="space-y-3">
                {recentAudits.map((a) => (
                  <div key={a.id} className="p-3 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD] text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#4A151B]">{a.action}</span>
                      <span className="text-[10px] text-[#8C7E6F]">
                        {new Date(a.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#5C4D3C] mt-1 line-clamp-2">
                      {a.details}
                    </p>
                    <span className="text-[10px] text-[#A89885] mt-1 block">
                      Actor: {a.userName || 'System'} ({a.userRole || 'Root'})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

