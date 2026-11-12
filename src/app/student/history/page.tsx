import React from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import StatusBadge from '@/components/StatusBadge';
import { ArrowLeft, History, FileText, ArrowRight } from 'lucide-react';

export default async function StudentHistoryPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'STUDENT' || !user.studentProfile) {
    redirect('/login');
  }

  const outpasses = await prisma.outpassRequest.findMany({
    where: { studentId: user.studentProfile.id },
    include: {
      approvals: true,
      exitRecord: true,
      returnRecord: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
      <Navbar user={user} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar user={user} />

        <main className="flex-1 p-4 sm:p-8 space-y-6 overflow-y-auto">
          <div className="flex items-center justify-between">
            <div>
              <Link
                href="/student"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A151B] hover:text-[#C5A059] transition mb-2"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Dashboard
              </Link>
              <h1 className="text-xl sm:text-2xl font-serif font-black text-[#4A151B]">
                Student Outpass History
              </h1>
              <p className="text-xs text-[#6B5E51]">
                Complete archive of all your past outpass submissions and gate movements
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF8F5] text-[#8C7E6F] uppercase text-[10px] font-bold border-b border-[#EBE0CD]">
                  <tr>
                    <th className="p-3">Request Number</th>
                    <th className="p-3">Reason & Destination</th>
                    <th className="p-3">Departure Date</th>
                    <th className="p-3">Return Date</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Gate Movements</th>
                    <th className="p-3 text-right">Pass</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5EFE4]">
                  {outpasses.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-xs text-[#8C7E6F]">
                        No outpass history records found.
                      </td>
                    </tr>
                  ) : (
                    outpasses.map((op) => (
                      <tr key={op.id} className="hover:bg-[#FAF8F5] transition">
                        <td className="p-3 font-mono font-bold text-[#4A151B]">
                          {op.requestNumber}
                        </td>
                        <td className="p-3">
                          <p className="font-bold text-[#2D1810]">{op.destination}</p>
                          <p className="text-[11px] text-[#6B5E51] truncate max-w-xs">{op.reason}</p>
                        </td>
                        <td className="p-3 text-[#5C4D3C]">
                          {op.departureDate} at {op.departureTime}
                        </td>
                        <td className="p-3 text-[#5C4D3C]">
                          {op.returnDate} at {op.returnTime}
                        </td>
                        <td className="p-3">
                          <StatusBadge status={op.status} />
                        </td>
                        <td className="p-3 text-[11px] text-[#5C4D3C]">
                          {op.exitRecord ? (
                            <span className="text-emerald-700 block">
                              ✓ Exit: {new Date(op.exitRecord.exitTimestamp).toLocaleDateString()}
                            </span>
                          ) : (
                            <span className="text-gray-400 block">— Not exited</span>
                          )}
                          {op.returnRecord ? (
                            <span className="text-teal-700 block font-medium">
                              ✓ Ret: {new Date(op.returnRecord.returnTimestamp).toLocaleDateString()}
                            </span>
                          ) : null}
                        </td>
                        <td className="p-3 text-right">
                          <Link
                            href={`/student/outpass/${op.requestNumber}`}
                            className="px-3 py-1 bg-[#FAF6F0] hover:bg-[#F5EDDC] text-[#4A151B] border border-[#DEC48E] rounded text-xs font-bold transition inline-block"
                          >
                            View
                          </Link>
                        </td>
                      </tr>
                    ))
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

