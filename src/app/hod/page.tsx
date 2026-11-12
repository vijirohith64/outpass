import React from 'react';
import { redirect } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import StatusBadge from '@/components/StatusBadge';
import HODClientView from './HODClientView';
import {
  Building,
  Clock,
  CheckCircle2,
  XCircle,
  GraduationCap,
  Users,
} from 'lucide-react';

export default async function HODDashboardPage() {
  const user = await getCurrentUser();

  if (!user || user.role !== 'HOD') {
    redirect('/login');
  }

  // Fetch department
  const dept = user.departmentId
    ? await prisma.department.findUnique({ where: { id: user.departmentId } })
    : null;

  // HOD receives requests belonging to their assigned department and strictly REGULAR_OUTPASS only
  const outpasses = await prisma.outpassRequest.findMany({
    where: {
      category: 'REGULAR_OUTPASS',
      student: {
        departmentId: user.departmentId || undefined,
      },
    },
    include: {
      student: {
        include: {
          user: true,
          department: true,
          course: true,
          hostel: true,
          mentor: true,
          hod: true,
        },
      },
      approvals: {
        orderBy: { timestamp: 'asc' },
      },
      qrCode: true,
      exitRecord: true,
      returnRecord: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  const departmentStudentsCount = await prisma.student.count({
    where: { departmentId: user.departmentId || undefined },
  });

  const pendingHODCount = outpasses.filter((op) => op.status === 'PENDING_HOD').length;
  const forwardedCount = outpasses.filter((op) =>
    ['PENDING_AD', 'PENDING_WARDEN', 'READY_FOR_EXIT', 'OUTSIDE_CAMPUS', 'RETURNED'].includes(op.status)
  ).length;
  const rejectedCount = outpasses.filter((op) => op.status === 'REJECTED').length;

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
      <Navbar user={user} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar user={user} />

        <main className="flex-1 p-4 sm:p-8 space-y-8 overflow-y-auto">
          {/* Header */}
          <div className="bg-white rounded-2xl border-2 border-[#C5A059] p-6 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF6F0] border border-[#DEC48E] text-[#4A151B] text-[11px] font-bold uppercase tracking-wider mb-2">
                <Building className="w-3.5 h-3.5 text-[#C5A059]" />
                Department Head Approval Authority
              </div>
              <h1 className="text-xl sm:text-2xl font-serif font-black text-[#4A151B]">
                HOD Dashboard: {user.name}
              </h1>
              <p className="text-xs text-[#6B5E51] mt-0.5">
                {dept ? dept.name : 'Department Head'} • Dhanalakshmi Srinivasan University
              </p>
            </div>

            <div className="text-center sm:text-right">
              <span className="text-xs font-bold text-[#8C7E6F] uppercase block">
                Department Enrolment
              </span>
              <span className="text-2xl font-black text-[#4A151B] font-mono">
                {departmentStudentsCount} Students
              </span>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-xl border border-[#EBE0CD] shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#8C7E6F] uppercase">Pending HOD Action</span>
                <Clock className="w-4 h-4 text-amber-500" />
              </div>
              <p className="text-2xl font-black text-amber-600 mt-2 font-mono">{pendingHODCount}</p>
              <span className="text-[10px] text-[#8C7E6F] mt-1 block">Mentor approved & forwarded</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-[#EBE0CD] shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#8C7E6F] uppercase">Forwarded to AD</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-2xl font-black text-emerald-600 mt-2 font-mono">{forwardedCount}</p>
              <span className="text-[10px] text-[#8C7E6F] mt-1 block">Approved and sent to AD</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-[#EBE0CD] shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#8C7E6F] uppercase">Declined by HOD</span>
                <XCircle className="w-4 h-4 text-rose-600" />
              </div>
              <p className="text-2xl font-black text-rose-600 mt-2 font-mono">{rejectedCount}</p>
              <span className="text-[10px] text-[#8C7E6F] mt-1 block">With documented remarks</span>
            </div>
          </div>

          {/* Client Table View */}
          <HODClientView initialOutpasses={outpasses} hodName={user.name} />
        </main>
      </div>
    </div>
  );
}

