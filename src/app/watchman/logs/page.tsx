import React from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import { ArrowLeft, LogOut, LogIn, Clock } from 'lucide-react';

export default async function WatchmanLogsPage() {
  const user = await getCurrentUser();
  if (!user || (user.role !== 'WATCHMAN' && user.role !== 'SUPER_ADMIN')) {
    redirect('/login');
  }

  const [exitLogs, returnLogs] = await Promise.all([
    prisma.exitRecord.findMany({
      take: 20,
      orderBy: { exitTimestamp: 'desc' },
      include: {
        student: { include: { user: true, department: true } },
        outpassRequest: true,
        watchman: true,
      },
    }),
    prisma.returnRecord.findMany({
      take: 20,
      orderBy: { returnTimestamp: 'desc' },
      include: {
        student: { include: { user: true, department: true } },
        outpassRequest: true,
        watchman: true,
      },
    }),
  ]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
      <Navbar user={user} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar user={user} />

        <main className="flex-1 p-4 sm:p-8 space-y-8 overflow-y-auto">
          <div>
            <Link
              href="/watchman"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A151B] hover:text-[#C5A059] transition mb-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back to QR Scanner
            </Link>
            <h1 className="text-xl sm:text-2xl font-serif font-black text-[#4A151B]">
              Gate Transaction & Security Logs
            </h1>
            <p className="text-xs text-[#6B5E51]">
              Live security audit trail of all exit and return events at university gates
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Exit Logs */}
            <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-serif font-bold text-[#4A151B] uppercase tracking-wider flex items-center gap-2">
                <LogOut className="w-4 h-4 text-emerald-600" />
                Recent Gate Exits
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF8F5] text-[#8C7E6F] text-[10px] uppercase font-bold border-b border-[#EBE0CD]">
                    <tr>
                      <th className="p-2.5">Student</th>
                      <th className="p-2.5">Outpass ID</th>
                      <th className="p-2.5">Exit Time</th>
                      <th className="p-2.5">Watchman</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5EFE4]">
                    {exitLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="p-2.5">
                          <span className="font-bold text-[#4A151B] block">{log.student.user.name}</span>
                          <span className="text-[10px] text-[#786C5E] font-mono">{log.student.registerNumber}</span>
                        </td>
                        <td className="p-2.5 font-mono font-bold text-[#4A151B]">{log.outpassRequest.requestNumber}</td>
                        <td className="p-2.5 text-[#5C4D3C]">
                          {new Date(log.exitTimestamp).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
                        </td>
                        <td className="p-2.5 text-[#6B5E51]">{log.watchmanName}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Return Logs */}
            <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-serif font-bold text-[#4A151B] uppercase tracking-wider flex items-center gap-2">
                <LogIn className="w-4 h-4 text-teal-600" />
                Recent Gate Returns
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF8F5] text-[#8C7E6F] text-[10px] uppercase font-bold border-b border-[#EBE0CD]">
                    <tr>
                      <th className="p-2.5">Student</th>
                      <th className="p-2.5">Outpass ID</th>
                      <th className="p-2.5">Return Time</th>
                      <th className="p-2.5">Late Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5EFE4]">
                    {returnLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="p-2.5">
                          <span className="font-bold text-[#4A151B] block">{log.student.user.name}</span>
                          <span className="text-[10px] text-[#786C5E] font-mono">{log.student.registerNumber}</span>
                        </td>
                        <td className="p-2.5 font-mono font-bold text-[#4A151B]">{log.outpassRequest.requestNumber}</td>
                        <td className="p-2.5 text-[#5C4D3C]">
                          {new Date(log.returnTimestamp).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
                        </td>
                        <td className="p-2.5">
                          {log.isLate ? (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-800">
                              Late ({log.lateDurationMinutes}m)
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-100 text-teal-800">
                              On Time
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

