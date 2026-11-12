import React from 'react';
import { redirect } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import { ArrowLeft, Building } from 'lucide-react';

export default async function WardenResidentsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'WARDEN') {
    redirect('/login');
  }

  const students = await prisma.student.findMany({
    where: user.hostelId ? { hostelId: user.hostelId } : {},
    include: {
      user: true,
      department: true,
      hostel: true,
      outpassRequests: {
        where: { status: 'OUTSIDE_CAMPUS' },
      },
    },
    orderBy: { roomNumber: 'asc' },
  });

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
      <Navbar user={user} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar user={user} />

        <main className="flex-1 p-4 sm:p-8 space-y-6 overflow-y-auto">
          <div>
            <Link
              href="/warden"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A151B] hover:text-[#C5A059] transition mb-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Dashboard
            </Link>
            <h1 className="text-xl sm:text-2xl font-serif font-black text-[#4A151B]">
              Hostel Resident Student Registry
            </h1>
            <p className="text-xs text-[#6B5E51]">
              Registered residents in {user.hostel?.name || 'Assigned University Hostels'} ({students.length} students)
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {students.map((st) => {
              const isCurrentlyOutside = st.outpassRequests.length > 0;

              return (
                <div
                  key={st.id}
                  className="bg-white p-5 rounded-2xl border border-[#EBE0CD] shadow-sm flex flex-col justify-between"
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
                        Room: <strong className="text-[#4A151B]">{st.roomNumber}</strong> • {st.department.code}
                      </span>
                    </div>
                  </div>

                  <div className="bg-[#FAF8F5] p-3 rounded-xl border border-[#EBE0CD] text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[#8C7E6F]">Student Contact:</span>
                      <span className="font-semibold text-[#2D1810]">{st.studentMobile}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#8C7E6F]">Parent Contact:</span>
                      <span className="font-semibold text-[#2D1810]">{st.parentMobile}</span>
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-[#EBE0CD]">
                      <span className="text-[#8C7E6F]">Hostel Status:</span>
                      <span
                        className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                          isCurrentlyOutside
                            ? 'bg-amber-100 text-amber-900 border border-amber-300'
                            : 'bg-emerald-100 text-emerald-900'
                        }`}
                      >
                        {isCurrentlyOutside ? 'OUTSIDE CAMPUS' : 'IN HOSTEL'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
}

