import React from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import StatusBadge from '@/components/StatusBadge';
import { ArrowLeft } from 'lucide-react';

export default async function WardenHistoryPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'WARDEN') {
    redirect('/login');
  }

  const outpasses = await prisma.outpassRequest.findMany({
    where: user.hostelId ? { student: { hostelId: user.hostelId } } : {},
    include: {
      student: { include: { user: true, hostel: true } },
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
          <div>
            <Link
              href="/warden"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A151B] hover:text-[#C5A059] transition mb-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Dashboard
            </Link>
            <h1 className="text-xl sm:text-2xl font-serif font-black text-[#4A151B]">
              Hostel Clearance & Gate Movement Archive
            </h1>
            <p className="text-xs text-[#6B5E51]">
              Historical records of all hostel clearance decisions and actual gate exit/return timestamps
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF8F5] text-[#8C7E6F] uppercase text-[10px] font-bold border-b border-[#EBE0CD]">
                  <tr>
                    <th className="p-3">Resident Student</th>
                    <th className="p-3">Room</th>
                    <th className="p-3">Outpass ID</th>
                    <th className="p-3">Destination</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Actual Gate Timestamps</th>
                    <th className="p-3 text-right">Pass</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5EFE4]">
                  {outpasses.map((op) => (
                    <tr key={op.id} className="hover:bg-[#FAF8F5] transition">
                      <td className="p-3">
                        <span className="font-bold text-[#4A151B] block">{op.student.user.name}</span>
                        <span className="font-mono text-[11px] text-[#786C5E]">{op.student.registerNumber}</span>
                      </td>
                      <td className="p-3 font-semibold text-[#2D1810]">Room {op.student.roomNumber}</td>
                      <td className="p-3 font-mono font-bold text-[#4A151B]">{op.requestNumber}</td>
                      <td className="p-3">{op.destination}</td>
                      <td className="p-3"><StatusBadge status={op.status} /></td>
                      <td className="p-3 text-[11px] text-[#5C4D3C]">
                        {op.exitRecord ? (
                          <span className="text-emerald-700 block">
                            Out: {new Date(op.exitRecord.exitTimestamp).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
                          </span>
                        ) : '— Not exited'}
                        {op.returnRecord ? (
                          <span className="text-teal-700 block font-medium">
                            In: {new Date(op.returnRecord.returnTimestamp).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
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
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

