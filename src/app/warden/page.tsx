import React from 'react';
import { redirect } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import StatusBadge from '@/components/StatusBadge';
import WardenClientView from './WardenClientView';
import {
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Building,
  QrCode,
  LogOut,
} from 'lucide-react';

export default async function WardenDashboardPage() {
  const user = await getCurrentUser();

  if (!user || user.role !== 'WARDEN') {
    redirect('/login');
  }

  // Warden receives requests after Mentor, HOD, and AD approval
  // Filter by hostel if warden is assigned to a hostel
  const whereCondition: any = {};
  if (user.hostelId) {
    whereCondition.student = { hostelId: user.hostelId };
  }

  const outpasses = await prisma.outpassRequest.findMany({
    where: whereCondition,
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

  const hostelResidentsCount = await prisma.student.count({
    where: user.hostelId ? { hostelId: user.hostelId } : {},
  });

  const pendingWardenCount = outpasses.filter((op) => op.status === 'PENDING_WARDEN').length;
  const readyExitCount = outpasses.filter((op) => op.status === 'READY_FOR_EXIT').length;
  const currentlyOutsideCount = outpasses.filter((op) => op.status === 'OUTSIDE_CAMPUS').length;
  const completedReturnsCount = outpasses.filter((op) => op.status === 'RETURNED').length;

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
                <ShieldCheck className="w-3.5 h-3.5 text-[#C5A059]" />
                Hostel Residence & Exit Clearance Desk
              </div>
              <h1 className="text-xl sm:text-2xl font-serif font-black text-[#4A151B]">
                Hostel Warden Dashboard
              </h1>
              <p className="text-xs text-[#6B5E51] mt-0.5">
                {user.name} • {user.designation || 'Chief Hostel Warden'}
              </p>
            </div>

            <div className="text-center sm:text-right">
              <span className="text-xs font-bold text-[#8C7E6F] uppercase block">
                Hostel Residents
              </span>
              <span className="text-2xl font-black text-teal-700 font-mono">
                {hostelResidentsCount} Students
              </span>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-[#EBE0CD] shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#8C7E6F] uppercase">Pending Clearance</span>
                <Clock className="w-4 h-4 text-amber-500" />
              </div>
              <p className="text-2xl font-black text-amber-600 mt-2 font-mono">{pendingWardenCount}</p>
              <span className="text-[10px] text-[#8C7E6F] mt-1 block">All academic approvals complete</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-[#EBE0CD] shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#8C7E6F] uppercase">Ready with QR</span>
                <QrCode className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-2xl font-black text-emerald-600 mt-2 font-mono">{readyExitCount}</p>
              <span className="text-[10px] text-[#8C7E6F] mt-1 block">Awaiting gate exit scan</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-[#EBE0CD] shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#8C7E6F] uppercase">Currently Outside</span>
                <LogOut className="w-4 h-4 text-blue-600" />
              </div>
              <p className="text-2xl font-black text-blue-700 mt-2 font-mono">{currentlyOutsideCount}</p>
              <span className="text-[10px] text-[#8C7E6F] mt-1 block">Exited via main gate</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-[#EBE0CD] shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#8C7E6F] uppercase">Returned Safely</span>
                <CheckCircle2 className="w-4 h-4 text-teal-600" />
              </div>
              <p className="text-2xl font-black text-teal-700 mt-2 font-mono">{completedReturnsCount}</p>
              <span className="text-[10px] text-[#8C7E6F] mt-1 block">Completed cycle</span>
            </div>
          </div>

          {/* Interactive Warden Client View */}
          <WardenClientView initialOutpasses={outpasses} wardenName={user.name} />
        </main>
      </div>
    </div>
  );
}

