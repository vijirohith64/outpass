import React from 'react';
import { redirect } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import StatusBadge from '@/components/StatusBadge';
import ApprovalTracker from '@/components/ApprovalTracker';
import {
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  LogOut,
  FilePlus,
  ArrowRight,
  ShieldCheck,
  Building,
  User,
  QrCode,
  Calendar,
  AlertCircle,
} from 'lucide-react';

export default async function StudentDashboardPage() {
  const user = await getCurrentUser();

  if (!user || user.role !== 'STUDENT') {
    redirect('/login');
  }

  const student = user.studentProfile;
  if (!student) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl border border-red-300 max-w-md text-center">
          <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-2" />
          <h2 className="text-lg font-bold text-[#4A151B]">Student Record Incomplete</h2>
          <p className="text-xs text-gray-600 mt-1">
            Your user account is missing a student profile. Please contact the university administrator.
          </p>
        </div>
      </div>
    );
  }

  // Fetch student outpasses
  const outpasses = await prisma.outpassRequest.findMany({
    where: { studentId: student.id },
    include: {
      student: {
        include: {
          user: true,
          department: true,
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

  // Calculate statistics
  const totalOutpasses = outpasses.length;
  const pendingRequests = outpasses.filter((op) =>
    ['PENDING_MENTOR', 'PENDING_HOD', 'PENDING_AD', 'PENDING_WARDEN'].includes(op.status)
  ).length;
  const approvedRequests = outpasses.filter((op) =>
    ['READY_FOR_EXIT', 'OUTSIDE_CAMPUS', 'RETURNED'].includes(op.status)
  ).length;
  const rejectedRequests = outpasses.filter((op) => op.status === 'REJECTED').length;
  const currentlyOutside = outpasses.filter((op) => op.status === 'OUTSIDE_CAMPUS').length;

  // Active outpass (most recent pending, ready, or outside pass)
  const activeOutpass = outpasses.find((op) =>
    [
      'PENDING_MENTOR',
      'PENDING_HOD',
      'PENDING_AD',
      'PENDING_WARDEN',
      'READY_FOR_EXIT',
      'OUTSIDE_CAMPUS',
    ].includes(op.status)
  );

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
      <Navbar user={user} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar user={user} />

        <main className="flex-1 p-4 sm:p-8 space-y-8 overflow-y-auto">
          {/* Welcome & Student Profile Header Card */}
          <div className="bg-white rounded-2xl border-2 border-[#C5A059] p-6 shadow-md relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-radial from-[#F5EDDC]/50 to-transparent pointer-events-none -mr-16 -mt-16 rounded-full" />

            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 relative z-10">
              <div className="relative w-28 h-28 rounded-full overflow-hidden border-4 border-[#C5A059] bg-[#FAF8F5] shadow-md shrink-0">
                <Image
                  src={student.photoUrl || '/images/default-avatar.svg'}
                  alt={user.name}
                  fill
                  className="object-cover"
                />
              </div>

              <div className="flex-1 text-center sm:text-left">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF6F0] border border-[#DEC48E] text-[#4A151B] text-[11px] font-bold uppercase tracking-wider mb-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#C5A059]" />
                  Verified DSU Student Account
                </div>
                <h1 className="text-xl sm:text-2xl font-serif font-black text-[#4A151B]">
                  Welcome back, {user.name}!
                </h1>
                <p className="text-xs font-mono font-bold text-[#8C7E6F] mt-0.5">
                  Register Number: {student.registerNumber}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 text-xs">
                  <div className="p-2.5 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD]">
                    <span className="text-[10px] text-[#8C7E6F] uppercase font-bold block">Department</span>
                    <span className="font-semibold text-[#4A151B]">{student.department?.code}</span>
                  </div>
                  <div className="p-2.5 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD]">
                    <span className="text-[10px] text-[#8C7E6F] uppercase font-bold block">Year & Sec</span>
                    <span className="font-semibold text-[#4A151B]">{student.year} - {student.section}</span>
                  </div>
                  <div className="p-2.5 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD]">
                    <span className="text-[10px] text-[#8C7E6F] uppercase font-bold block">Hostel & Room</span>
                    <span className="font-semibold text-[#4A151B] truncate block" title={student.hostel?.name}>
                      {student.hostel?.name?.split(' ')[0]} - Rm {student.roomNumber}
                    </span>
                  </div>
                  <div className="p-2.5 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD]">
                    <span className="text-[10px] text-[#8C7E6F] uppercase font-bold block">Faculty Mentor</span>
                    <span className="font-semibold text-[#4A151B] truncate block" title={student.mentor?.name}>
                      {student.mentor?.name?.split(' ')[0]} {student.mentor?.name?.split(' ')[1] || ''}
                    </span>
                  </div>
                </div>
              </div>

              <div className="shrink-0 self-center sm:self-start">
                <Link
                  href="/student/apply"
                  className="px-5 py-3 bg-[#4A151B] hover:bg-[#360E13] text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-2"
                >
                  <FilePlus className="w-4 h-4 text-[#D4AF37]" />
                  Apply for Outpass
                </Link>
              </div>
            </div>
          </div>

          {/* Dashboard Statistics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <div className="bg-white p-4 rounded-xl border border-[#EBE0CD] shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#8C7E6F] uppercase">Total Requests</span>
                <FileText className="w-4 h-4 text-[#C5A059]" />
              </div>
              <p className="text-2xl font-black text-[#4A151B] mt-2 font-mono">{totalOutpasses}</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-[#EBE0CD] shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#8C7E6F] uppercase">Pending</span>
                <Clock className="w-4 h-4 text-amber-500" />
              </div>
              <p className="text-2xl font-black text-amber-600 mt-2 font-mono">{pendingRequests}</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-[#EBE0CD] shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#8C7E6F] uppercase">Approved</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-2xl font-black text-emerald-600 mt-2 font-mono">{approvedRequests}</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-[#EBE0CD] shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#8C7E6F] uppercase">Rejected</span>
                <XCircle className="w-4 h-4 text-rose-600" />
              </div>
              <p className="text-2xl font-black text-rose-600 mt-2 font-mono">{rejectedRequests}</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-[#EBE0CD] shadow-sm col-span-2 sm:col-span-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#8C7E6F] uppercase">Outside Campus</span>
                <LogOut className="w-4 h-4 text-blue-600" />
              </div>
              <p className="text-2xl font-black text-blue-700 mt-2 font-mono">{currentlyOutside}</p>
            </div>
          </div>

          {/* Active Outpass Approval Tracker Banner */}
          {activeOutpass && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                  <h2 className="text-base font-serif font-bold text-[#4A151B]">
                    Live Active Outpass: {activeOutpass.requestNumber}
                  </h2>
                </div>
                <Link
                  href={`/student/outpass/${activeOutpass.requestNumber}`}
                  className="text-xs font-bold text-[#C5A059] hover:underline flex items-center gap-1"
                >
                  View Digital Pass <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <ApprovalTracker outpass={activeOutpass} />

              {/* Ready for Exit QR Alert Banner */}
              {activeOutpass.status === 'READY_FOR_EXIT' && activeOutpass.qrCode && (
                <div className="bg-emerald-50 border-2 border-emerald-400 rounded-xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-4 text-center sm:text-left">
                    <div className="relative w-20 h-20 p-1 bg-white border border-emerald-500 rounded-lg shrink-0 shadow-sm">
                      <Image
                        src={activeOutpass.qrCode.qrCodeDataUrl || '/images/default-avatar.svg'}
                        alt="QR Code"
                        fill
                        className="object-contain"
                      />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-emerald-950">
                        Your Outpass is Approved & Ready for Exit!
                      </h4>
                      <p className="text-xs text-emerald-800 mt-0.5">
                        Show this QR code to the watchman at the university main gate when departing.
                      </p>
                      <span className="text-[11px] font-mono font-bold text-emerald-900 mt-1 block">
                        Scheduled Out: {activeOutpass.departureDate} at {activeOutpass.departureTime}
                      </span>
                    </div>
                  </div>

                  <Link
                    href={`/student/outpass/${activeOutpass.requestNumber}`}
                    className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold shadow transition shrink-0"
                  >
                    Open Digital Outpass & QR
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Outpass History Table */}
          <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-serif font-bold text-[#4A151B]">
                  Recent Outpass Requests
                </h3>
                <p className="text-xs text-[#6B5E51]">
                  Complete log of your outpass applications and movements
                </p>
              </div>
              <Link
                href="/student/history"
                className="text-xs font-bold text-[#C5A059] hover:underline"
              >
                View all ({outpasses.length})
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF8F5] text-[#8C7E6F] uppercase text-[10px] font-bold border-b border-[#EBE0CD]">
                  <tr>
                    <th className="p-3">Request ID</th>
                    <th className="p-3">Destination & Reason</th>
                    <th className="p-3">Departure Date</th>
                    <th className="p-3">Return Date</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5EFE4]">
                  {outpasses.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-xs text-[#8C7E6F]">
                        No outpass requests found. Click &quot;Apply for Outpass&quot; to submit your first request.
                      </td>
                    </tr>
                  ) : (
                    outpasses.slice(0, 5).map((op) => (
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
                        <td className="p-3 text-right">
                          <Link
                            href={`/student/outpass/${op.requestNumber}`}
                            className="px-3 py-1 bg-[#FAF6F0] hover:bg-[#F5EDDC] text-[#4A151B] border border-[#DEC48E] rounded text-xs font-bold transition inline-block"
                          >
                            Details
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

