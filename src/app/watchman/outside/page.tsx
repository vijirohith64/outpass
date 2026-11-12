import React from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import StatusBadge from '@/components/StatusBadge';
import { ArrowLeft, LogOut, Phone } from 'lucide-react';

export default async function WatchmanOutsideStudentsPage() {
  const user = await getCurrentUser();
  if (!user || (user.role !== 'WATCHMAN' && user.role !== 'SUPER_ADMIN')) {
    redirect('/login');
  }

  const outpasses = await prisma.outpassRequest.findMany({
    where: { status: 'OUTSIDE_CAMPUS' },
    include: {
      student: { include: { user: true, department: true, hostel: true, mentor: true } },
      exitRecord: true,
    },
    orderBy: { updatedAt: 'desc' },
  });

  const now = new Date();

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
      <Navbar user={user} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar user={user} />

        <main className="flex-1 p-4 sm:p-8 space-y-6 overflow-y-auto">
          <div>
            <Link
              href="/watchman"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A151B] hover:text-[#C5A059] transition mb-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back to QR Scanner
            </Link>
            <h1 className="text-xl sm:text-2xl font-serif font-black text-[#4A151B]">
              Students Currently Outside Campus
            </h1>
            <p className="text-xs text-[#6B5E51]">
              Live roster of campus departures awaiting return clearance ({outpasses.length} students)
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF8F5] text-[#8C7E6F] uppercase text-[10px] font-bold border-b border-[#EBE0CD]">
                  <tr>
                    <th className="p-3">Student Details</th>
                    <th className="p-3">Outpass ID</th>
                    <th className="p-3">Destination</th>
                    <th className="p-3">Exit Gate & Time</th>
                    <th className="p-3">Reporting Return Time</th>
                    <th className="p-3">Emergency Contact</th>
                    <th className="p-3 text-right">Pass</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5EFE4]">
                  {outpasses.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-xs text-[#8C7E6F]">
                        All students have safely returned to campus.
                      </td>
                    </tr>
                  ) : (
                    outpasses.map((op) => {
                      const scheduled = new Date(`${op.returnDate}T${op.returnTime || '20:00'}:00`);
                      const isOverdue = now > scheduled;

                      return (
                        <tr key={op.id} className="hover:bg-[#FAF8F5] transition">
                          <td className="p-3">
                            <span className="font-bold text-[#4A151B] block">{op.student.user.name}</span>
                            <span className="font-mono text-[11px] text-[#786C5E]">
                              {op.student.registerNumber} • {op.student.hostel.name.split(' ')[0]} (Rm {op.student.roomNumber})
                            </span>
                          </td>
                          <td className="p-3 font-mono font-bold text-[#4A151B]">{op.requestNumber}</td>
                          <td className="p-3 font-semibold text-[#2D1810]">{op.destination}</td>
                          <td className="p-3 text-[#5C4D3C]">
                            {op.exitRecord ? (
                              <>
                                <span className="block font-medium">{op.exitRecord.exitGate}</span>
                                <span className="text-[10px] text-[#8C7E6F]">
                                  {new Date(op.exitRecord.exitTimestamp).toLocaleString('en-IN', {
                                    dateStyle: 'short',
                                    timeStyle: 'short',
                                  })}
                                </span>
                              </>
                            ) : '—'}
                          </td>
                          <td className="p-3">
                            <span className="font-bold text-[#4A151B] block">
                              {op.returnDate} at {op.returnTime}
                            </span>
                            {isOverdue && (
                              <span className="inline-block mt-0.5 px-2 py-0.5 bg-red-100 text-red-800 text-[10px] font-bold rounded">
                                ⚠ OVERDUE RETURN
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-[#5C4D3C]">
                            <span className="block">Student: {op.student.studentMobile}</span>
                            <span className="block">Parent: {op.parentMobile}</span>
                          </td>
                          <td className="p-3 text-right">
                            <Link
                              href={`/student/outpass/${op.requestNumber}`}
                              className="px-3 py-1 bg-[#FAF6F0] hover:bg-[#F5EDDC] text-[#4A151B] border border-[#DEC48E] rounded text-xs font-bold transition inline-block"
                            >
                              Details
                            </Link>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

