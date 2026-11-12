import React from 'react';
import { redirect } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import StatusBadge from '@/components/StatusBadge';
import ADClientView from './ADClientView';
import {
  Award,
  Clock,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Building,
} from 'lucide-react';

export default async function ADDashboardPage() {
  const user = await getCurrentUser();

  if (!user || user.role !== 'ASSISTANT_DIRECTOR') {
    redirect('/login');
  }

  // AD receives requests after Mentor & HOD approval, strictly REGULAR_OUTPASS only
  const outpasses = await prisma.outpassRequest.findMany({
    where: {
      category: 'REGULAR_OUTPASS',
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

  const pendingADCount = outpasses.filter((op) => op.status === 'PENDING_AD').length;
  const sanctionedCount = outpasses.filter((op) =>
    ['PENDING_WARDEN', 'READY_FOR_EXIT', 'OUTSIDE_CAMPUS', 'RETURNED'].includes(op.status)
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
                <Award className="w-3.5 h-3.5 text-[#C5A059]" />
                University Directorate Sanction Office
              </div>
              <h1 className="text-xl sm:text-2xl font-serif font-black text-[#4A151B]">
                Assistant Director Dashboard
              </h1>
              <p className="text-xs text-[#6B5E51] mt-0.5">
                {user.name} • {user.designation || 'Assistant Director (Academic & Student Affairs)'}
              </p>
            </div>

            <div className="text-center sm:text-right">
              <span className="text-xs font-bold text-[#8C7E6F] uppercase block">
                Pending Sanctions
              </span>
              <span className="text-2xl font-black text-purple-700 font-mono">
                {pendingADCount} Requests
              </span>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-xl border border-[#EBE0CD] shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#8C7E6F] uppercase">Pending AD Sanction</span>
                <Clock className="w-4 h-4 text-purple-600" />
              </div>
              <p className="text-2xl font-black text-purple-700 mt-2 font-mono">{pendingADCount}</p>
              <span className="text-[10px] text-[#8C7E6F] mt-1 block">Verified by Mentor & HOD</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-[#EBE0CD] shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#8C7E6F] uppercase">Sanctioned & Sent to Warden</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-2xl font-black text-emerald-600 mt-2 font-mono">{sanctionedCount}</p>
              <span className="text-[10px] text-[#8C7E6F] mt-1 block">Awaiting hostel clearance</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-[#EBE0CD] shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#8C7E6F] uppercase">Declined Requests</span>
                <XCircle className="w-4 h-4 text-rose-600" />
              </div>
              <p className="text-2xl font-black text-rose-600 mt-2 font-mono">{rejectedCount}</p>
              <span className="text-[10px] text-[#8C7E6F] mt-1 block">With audit reasons</span>
            </div>
          </div>

          {/* Interactive Client View */}
          <ADClientView initialOutpasses={outpasses} adName={user.name} />
        </main>
      </div>
    </div>
  );
}

