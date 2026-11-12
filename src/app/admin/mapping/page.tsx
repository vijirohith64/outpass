import React from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import MappingClient from './MappingClient';
import { ArrowRightLeft, ArrowLeft } from 'lucide-react';

export default async function StudentStaffMappingPage() {
  const user = await getCurrentUser();

  if (!user || user.role !== 'SUPER_ADMIN') {
    redirect('/login');
  }

  const [departments, hostels, mentors, hods, deans, wardens, watchmen, students] = await Promise.all([
    prisma.department.findMany({
      include: {
        faculty: { where: { isDeleted: false, role: 'HOD' } },
      },
      orderBy: { code: 'asc' },
    }),
    prisma.hostel.findMany({
      include: { warden: true },
      orderBy: { name: 'asc' },
    }),
    prisma.user.findMany({
      where: { isDeleted: false, role: 'MENTOR' },
      include: { department: true, mentorStudents: { select: { id: true } } },
      orderBy: { name: 'asc' },
    }),
    prisma.user.findMany({
      where: { isDeleted: false, role: 'HOD' },
      include: { department: true },
      orderBy: { name: 'asc' },
    }),
    prisma.user.findMany({
      where: { isDeleted: false, role: { in: ['DEAN', 'ASSISTANT_DIRECTOR'] } },
      include: { department: true },
      orderBy: { name: 'asc' },
    }),
    prisma.user.findMany({
      where: { isDeleted: false, role: 'WARDEN' },
      include: { hostel: true },
      orderBy: { name: 'asc' },
    }),
    prisma.user.findMany({
      where: { isDeleted: false, role: 'WATCHMAN' },
      orderBy: { name: 'asc' },
    }),
    prisma.student.findMany({
      where: { isDeleted: false },
      include: { user: true, department: true, mentor: true, hod: true },
      orderBy: { registerNumber: 'asc' },
      take: 200,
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
                <ArrowRightLeft className="w-3.5 h-3.5 text-[#C5A059]" />
                University Organizational Hierarchy
              </div>
              <h1 className="text-xl sm:text-2xl font-serif font-black text-[#4A151B]">
                Student & Staff Authority Mapping
              </h1>
              <p className="text-xs text-[#6B5E51] mt-0.5">
                Centralized binding of Mentors to students, HODs to departments, Deans to schools, Wardens to hostels, and Watchmen to gates
              </p>
            </div>
          </div>

          <MappingClient
            departments={departments}
            hostels={hostels}
            mentors={mentors}
            hods={hods}
            deans={deans}
            wardens={wardens}
            watchmen={watchmen}
            initialStudents={students}
          />
        </main>
      </div>
    </div>
  );
}

