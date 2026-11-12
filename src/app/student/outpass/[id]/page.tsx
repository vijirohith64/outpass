import React from 'react';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import DigitalOutpassCard from '@/components/DigitalOutpassCard';
import ApprovalTracker from '@/components/ApprovalTracker';
import { ArrowLeft, ShieldAlert } from 'lucide-react';

interface OutpassPageProps {
  params: { id: string };
}

export default async function StudentOutpassDetailPage({ params }: OutpassPageProps) {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }

  const { id } = params;

  const outpass = await prisma.outpassRequest.findFirst({
    where: {
      OR: [{ id }, { requestNumber: id }],
    },
    include: {
      student: {
        include: {
          user: true,
          department: true,
          course: true,
          hostel: {
            include: { warden: true },
          },
          mentor: true,
          hod: true,
        },
      },
      approvals: {
        orderBy: { timestamp: 'asc' },
      },
      qrCode: true,
      exitRecord: {
        include: { watchman: true },
      },
      returnRecord: {
        include: { watchman: true },
      },
    },
  });

  if (!outpass) {
    notFound();
  }

  // Security check: If student role, ensure it belongs to the logged in student
  if (user.role === 'STUDENT' && outpass.student.userId !== user.id) {
    redirect('/student');
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
      <Navbar user={user} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar user={user} />

        <main className="flex-1 p-4 sm:p-8 space-y-8 overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between">
            <Link
              href={user.role === 'STUDENT' ? '/student' : `/${user.role.toLowerCase()}`}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A151B] hover:text-[#C5A059] transition"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Dashboard
            </Link>

            <span className="text-xs font-mono font-bold text-[#C5A059] bg-white px-3 py-1 rounded-full border border-[#DEC48E]">
              {outpass.requestNumber}
            </span>
          </div>

          {/* Visual Approval Tracker */}
          <ApprovalTracker outpass={outpass} />

          {/* Digital Outpass Certificate Card */}
          <DigitalOutpassCard outpass={outpass} />
        </main>
      </div>
    </div>
  );
}

