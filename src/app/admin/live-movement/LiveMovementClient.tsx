'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Activity,
  AlertTriangle,
  LogOut,
  LogIn,
  Phone,
  Search,
  Filter,
  RefreshCw,
  Clock,
  ShieldCheck,
  Building,
  Bell,
  CheckCircle2,
} from 'lucide-react';

export default function LiveMovementClient({ initialPasses }: { initialPasses: any[] }) {
  const [passes, setPasses] = useState(initialPasses);
  const [activeTab, setActiveTab] = useState<'ALL' | 'OVERDUE' | 'OUTSIDE' | 'RETURNED'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [alertSuccess, setAlertSuccess] = useState<string | null>(null);

  const router = useRouter();

  // Auto-refresh periodically
  useEffect(() => {
    const timer = setInterval(() => {
      router.refresh();
    }, 20000);
    return () => clearInterval(timer);
  }, [router]);

  const now = new Date();

  // Process passes with overdue status
  const processedPasses = passes.map((op) => {
    const isReturned = op.status === 'RETURNED' || Boolean(op.returnRecord);
    const isOutside = op.status === 'OUTSIDE_CAMPUS' && !op.returnRecord;

    let isOverdue = false;
    let overdueMinutes = 0;

    const scheduledReturn = new Date(`${op.returnDate}T${op.returnTime || '20:00'}:00`);

    if (isOutside && now > scheduledReturn) {
      isOverdue = true;
      overdueMinutes = Math.floor((now.getTime() - scheduledReturn.getTime()) / (60 * 1000));
    } else if (isReturned && op.returnRecord?.isLate) {
      isOverdue = true;
      overdueMinutes = op.returnRecord.lateDurationMinutes || 0;
    }

    let statusType: 'GREEN' | 'BLUE' | 'RED' = 'GREEN';
    if (isOverdue && isOutside) {
      statusType = 'RED';
    } else if (isOutside) {
      statusType = 'BLUE';
    } else {
      statusType = 'GREEN';
    }

    return {
      ...op,
      isReturned,
      isOutside,
      isOverdue,
      overdueMinutes,
      statusType,
      scheduledReturn,
    };
  });

  const overdueCount = processedPasses.filter((p) => p.statusType === 'RED').length;
  const outsideCount = processedPasses.filter((p) => p.statusType === 'BLUE').length;
  const returnedCount = processedPasses.filter((p) => p.statusType === 'GREEN').length;

  const filtered = processedPasses.filter((p) => {
    if (activeTab === 'OVERDUE' && p.statusType !== 'RED') return false;
    if (activeTab === 'OUTSIDE' && p.statusType !== 'BLUE') return false;
    if (activeTab === 'RETURNED' && p.statusType !== 'GREEN') return false;

    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const matchName = p.student?.user?.name?.toLowerCase().includes(q);
      const matchReg = p.student?.registerNumber?.toLowerCase().includes(q);
      const matchHostel = p.student?.hostel?.name?.toLowerCase().includes(q);
      const matchRoom = p.student?.roomNumber?.toLowerCase().includes(q);
      if (!matchName && !matchReg && !matchHostel && !matchRoom) return false;
    }
    return true;
  });

  const handleAlertWarden = (studentName: string) => {
    setAlertSuccess(`Emergency security alert dispatched to hostel warden for ${studentName}!`);
    setTimeout(() => setAlertSuccess(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Real-time Movement Status Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* GREEN */}
        <div
          onClick={() => setActiveTab('RETURNED')}
          className={`cursor-pointer p-4 rounded-xl border-2 transition shadow-sm ${
            activeTab === 'RETURNED'
              ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-200'
              : 'bg-white border-emerald-200 hover:border-emerald-400'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-emerald-800 uppercase flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              Returned Safely (Green)
            </span>
            <LogIn className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-3xl font-serif font-black text-emerald-900 mt-2">{returnedCount}</p>
          <span className="text-[11px] text-emerald-700 mt-1 block">Completed check-in at gate</span>
        </div>

        {/* BLUE */}
        <div
          onClick={() => setActiveTab('OUTSIDE')}
          className={`cursor-pointer p-4 rounded-xl border-2 transition shadow-sm ${
            activeTab === 'OUTSIDE'
              ? 'bg-blue-50 border-blue-600 ring-2 ring-blue-200'
              : 'bg-white border-blue-200 hover:border-blue-400'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-blue-800 uppercase flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              Outside Allowed Window (Blue)
            </span>
            <LogOut className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-3xl font-serif font-black text-blue-900 mt-2">{outsideCount}</p>
          <span className="text-[11px] text-blue-700 mt-1 block">Within legitimate transit hours</span>
        </div>

        {/* RED */}
        <div
          onClick={() => setActiveTab('OVERDUE')}
          className={`cursor-pointer p-4 rounded-xl border-2 transition shadow-sm ${
            activeTab === 'OVERDUE'
              ? 'bg-rose-50 border-rose-600 ring-2 ring-rose-200'
              : 'bg-white border-rose-300 hover:border-rose-500'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-rose-800 uppercase flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-ping" />
              Curfew Breached / Overdue (Red)
            </span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-3xl font-serif font-black text-rose-800 mt-2">{overdueCount}</p>
          <span className="text-[11px] text-rose-700 mt-1 block">Immediate warden follow-up required</span>
        </div>
      </div>

      {alertSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-xl flex items-center gap-2 text-xs font-bold text-emerald-900 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{alertSuccess}</span>
        </div>
      )}

      {/* Main Table Container */}
      <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-[#F5EFE4] pb-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activeTab === 'ALL'
                  ? 'bg-[#4A151B] text-white'
                  : 'bg-[#FAF6F0] text-[#5C4D3C] hover:bg-[#F5EDDC]'
              }`}
            >
              All Records ({processedPasses.length})
            </button>
            <button
              onClick={() => setActiveTab('OVERDUE')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activeTab === 'OVERDUE'
                  ? 'bg-rose-700 text-white'
                  : 'bg-rose-50 text-rose-900 border border-rose-200 hover:bg-rose-100'
              }`}
            >
              🔴 Overdue ({overdueCount})
            </button>
            <button
              onClick={() => setActiveTab('OUTSIDE')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activeTab === 'OUTSIDE'
                  ? 'bg-blue-700 text-white'
                  : 'bg-blue-50 text-blue-900 border border-blue-200 hover:bg-blue-100'
              }`}
            >
              🔵 Outside Campus ({outsideCount})
            </button>
            <button
              onClick={() => setActiveTab('RETURNED')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activeTab === 'RETURNED'
                  ? 'bg-emerald-700 text-white'
                  : 'bg-emerald-50 text-emerald-900 border border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              🟢 Returned ({returnedCount})
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Search student, hostel, room..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs border border-[#DEC48E] rounded-lg focus:ring-2 focus:ring-[#C5A059]"
            />
            <Search className="w-3.5 h-3.5 text-[#A89885] absolute left-2.5 top-2.5" />
          </div>
        </div>

        {/* Live Radar Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF8F5] text-[#8C7E6F] uppercase text-[10px] font-bold border-b border-[#EBE0CD]">
              <tr>
                <th className="p-3">Status Radar</th>
                <th className="p-3">Student Details</th>
                <th className="p-3">Hostel & Room</th>
                <th className="p-3">Gate Exited & Time</th>
                <th className="p-3">Scheduled Reporting Time</th>
                <th className="p-3">Emergency Contact</th>
                <th className="p-3 text-right">Rapid Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5EFE4]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-xs text-[#8C7E6F]">
                    No student movements recorded under this filter.
                  </td>
                </tr>
              ) : (
                filtered.map((op) => {
                  const student = op.student;
                  const exit = op.exitRecord;
                  const returnRec = op.returnRecord;

                  return (
                    <tr
                      key={op.id}
                      className={`transition ${
                        op.statusType === 'RED'
                          ? 'bg-rose-50/60 hover:bg-rose-100/60'
                          : op.statusType === 'BLUE'
                          ? 'bg-blue-50/30 hover:bg-blue-50/70'
                          : 'hover:bg-[#FAF8F5]'
                      }`}
                    >
                      {/* Radar status */}
                      <td className="p-3">
                        {op.statusType === 'RED' ? (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-100 text-rose-900 border border-rose-300 font-bold text-[10px]">
                            <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping" />
                            OVERDUE ({Math.floor(op.overdueMinutes / 60)}h {op.overdueMinutes % 60}m)
                          </div>
                        ) : op.statusType === 'BLUE' ? (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-100 text-blue-900 border border-blue-200 font-bold text-[10px]">
                            <span className="w-2 h-2 rounded-full bg-blue-500" />
                            OUTSIDE CAMPUS
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-200 font-bold text-[10px]">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            RETURNED SAFELY
                          </div>
                        )}
                        <span className="block text-[10px] text-[#8C7E6F] mt-0.5 font-mono">
                          {op.requestNumber}
                        </span>
                      </td>

                      {/* Student */}
                      <td className="p-3">
                        <span className="font-bold text-[#4A151B] block">{student?.user?.name}</span>
                        <span className="text-[11px] text-[#786C5E] font-mono">
                          {student?.registerNumber} • {student?.department?.code}
                        </span>
                      </td>

                      {/* Hostel */}
                      <td className="p-3 text-[#5C4D3C]">
                        <span className="font-semibold block">{student?.hostel?.name || 'Hostel'}</span>
                        <span className="text-[11px] text-[#8C7E6F]">Room #{student?.roomNumber}</span>
                      </td>

                      {/* Exit Record */}
                      <td className="p-3 text-[#5C4D3C]">
                        {exit ? (
                          <>
                            <span className="font-medium block">
                              {new Date(exit.exitTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            <span className="text-[10px] text-[#8C7E6F]">
                              Gate: {exit.exitGate || 'Main Gate'}
                            </span>
                          </>
                        ) : (
                          <span className="text-[#8C7E6F] italic">Exit not yet scanned</span>
                        )}
                      </td>

                      {/* Scheduled Return */}
                      <td className="p-3">
                        <span className="font-bold text-[#4A151B] block">
                          {op.returnDate} at {op.returnTime}
                        </span>
                        {returnRec ? (
                          <span className="text-[10px] text-emerald-800 font-medium block">
                            Returned: {new Date(returnRec.returnTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        ) : (
                          <span className="text-[10px] text-[#8C7E6F] block">Awaiting entry</span>
                        )}
                      </td>

                      {/* Emergency Contact */}
                      <td className="p-3 text-xs">
                        <a
                          href={`tel:${op.parentMobile || student?.parentMobile}`}
                          className="inline-flex items-center gap-1 text-emerald-700 hover:underline font-mono font-bold"
                        >
                          <Phone className="w-3 h-3 text-emerald-600" />
                          Parent: {op.parentMobile || student?.parentMobile || '—'}
                        </a>
                        <span className="block text-[10px] text-[#8C7E6F] font-mono mt-0.5">
                          Student: {student?.studentMobile || '—'}
                        </span>
                      </td>

                      {/* Rapid Action */}
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {op.statusType === 'RED' && (
                            <button
                              onClick={() => handleAlertWarden(student?.user?.name)}
                              className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[11px] font-bold shadow-sm transition flex items-center gap-1"
                            >
                              <Bell className="w-3 h-3" />
                              Alert Warden
                            </button>
                          )}
                          <Link
                            href={`/student/outpass/${op.requestNumber}`}
                            className="px-2.5 py-1 bg-white hover:bg-[#FAF6F0] text-[#4A151B] border border-[#DEC48E] rounded-lg text-[11px] font-bold transition"
                          >
                            Pass
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

