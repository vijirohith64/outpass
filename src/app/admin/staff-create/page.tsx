import React from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import StaffCreateClient from './StaffCreateClient';
import { UserPlus, ArrowLeft } from 'lucide-react';

export default async function StaffAccountCreationPage() {
  const user = await getCurrentUser();

  if (!user || user.role !== 'SUPER_ADMIN') {
    redirect('/login');
  }

  const [departments, hostels, unassignedStudents] = await Promise.all([
    prisma.department.findMany({ orderBy: { code: 'asc' } }),
    prisma.hostel.findMany({ orderBy: { name: 'asc' } }),
    prisma.student.findMany({
      where: { isDeleted: false },
      include: { user: true, department: true },
      take: 100,
    }),
  ]);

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
                <UserPlus className="w-3.5 h-3.5 text-[#C5A059]" />
                Centralized Authority Provisioning
              </div>
              <h1 className="text-xl sm:text-2xl font-serif font-black text-[#4A151B]">
                Staff & Faculty Account Creation
              </h1>
              <p className="text-xs text-[#6B5E51] mt-0.5">
                Super Admin centralized account setup for Mentors, HODs, Deans, Wardens, and Watchmen with login credentials export
              </p>
            </div>
          </div>

          <StaffCreateClient
            departments={departments}
            hostels={hostels}
            initialStudents={unassignedStudents}
          />
        </main>
      </div>
    </div>
  );
}

