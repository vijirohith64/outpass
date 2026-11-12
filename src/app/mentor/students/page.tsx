import React from 'react';
import { redirect } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import { ArrowLeft, Users, Phone, Building } from 'lucide-react';

export default async function MentorStudentsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'MENTOR') {
    redirect('/login');
  }

  const students = await prisma.student.findMany({
    where: { mentorId: user.id },
    include: {
      user: true,
      department: true,
      hostel: true,
      outpassRequests: {
        orderBy: { createdAt: 'desc' },
        take: 3,
      },
    },
    orderBy: { registerNumber: 'asc' },
  });

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
      <Navbar user={user} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar user={user} />

        <main className="flex-1 p-4 sm:p-8 space-y-6 overflow-y-auto">
          <div>
            <Link
              href="/mentor"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A151B] hover:text-[#C5A059] transition mb-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Dashboard
            </Link>
            <h1 className="text-xl sm:text-2xl font-serif font-black text-[#4A151B]">
              Assigned Mentee Directory
            </h1>
            <p className="text-xs text-[#6B5E51]">
              Students officially under your academic mentorship and outpass jurisdiction ({students.length} students)
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {students.map((st) => (
              <div
                key={st.id}
                className="bg-white p-5 rounded-2xl border border-[#EBE0CD] shadow-sm hover:border-[#C5A059] transition flex flex-col justify-between"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-[#C5A059] shrink-0 bg-[#FAF6F0]">
                    <Image
                      src={st.photoUrl || '/images/default-avatar.svg'}
                      alt={st.user.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#4A151B] uppercase">{st.user.name}</h3>
                    <p className="font-mono text-xs text-[#C5A059] font-bold">{st.registerNumber}</p>
                    <span className="text-[11px] text-[#786C5E] block">
                      {st.year} - {st.section} • {st.department.code}
                    </span>
                  </div>
                </div>

                <div className="bg-[#FAF8F5] p-3 rounded-xl border border-[#EBE0CD] text-xs space-y-1 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[#8C7E6F]">Hostel & Room:</span>
                    <span className="font-semibold text-[#4A151B]">
                      {st.hostel.name.split(' ')[0]} - Rm {st.roomNumber}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#8C7E6F]">Student Contact:</span>
                    <span className="font-semibold text-[#2D1810]">{st.studentMobile}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#8C7E6F]">Parent Contact:</span>
                    <span className="font-semibold text-[#2D1810]">{st.parentMobile}</span>
                  </div>
                </div>

                <div className="text-[11px] text-[#786C5E] border-t border-[#F5EFE4] pt-2 flex items-center justify-between">
                  <span>Past Outpasses: {st.outpassRequests.length} logged</span>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}

