'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  QrCode,
  LogOut,
  LogIn,
  AlertTriangle,
  Clock,
  Shield,
  ShieldAlert,
  Search,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import StatusBadge from '@/components/StatusBadge';
import QRScannerModal from '@/components/QRScannerModal';

export default function WatchmanDashboardPage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [gateStats, setGateStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [selectedPrefillCode, setSelectedPrefillCode] = useState('');

  const router = useRouter();

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [userRes, statsRes] = await Promise.all([
        fetch('/api/auth/me'),
        fetch('/api/gate/stats'),
      ]);

      if (userRes.ok) {
        const uData = await userRes.json();
        setCurrentUser(uData.user);
        if (uData.user?.role !== 'WATCHMAN' && uData.user?.role !== 'SUPER_ADMIN') {
          router.push('/login');
          return;
        }
      } else {
        router.push('/login');
        return;
      }

      if (statsRes.ok) {
        const sData = await statsRes.json();
        setGateStats(sData);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenScannerWithCode = (code: string) => {
    setSelectedPrefillCode(code);
    setIsScannerOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#4A151B]" />
      </div>
    );
  }

  const currentlyOutside = gateStats?.currentlyOutside || 0;
  const todayExitsCount = gateStats?.todayExitsCount || 0;
  const todayReturnsCount = gateStats?.todayReturnsCount || 0;
  const overdueCount = gateStats?.overdueCount || 0;
  const outsideStudents = gateStats?.outsideStudents || [];

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
      <Navbar user={currentUser} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar user={currentUser} />

        <main className="flex-1 p-4 sm:p-8 space-y-8 overflow-y-auto">
          {/* Header */}
          <div className="bg-white rounded-2xl border-2 border-[#C5A059] p-6 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF6F0] border border-[#DEC48E] text-[#4A151B] text-[11px] font-bold uppercase tracking-wider mb-2">
                <Shield className="w-3.5 h-3.5 text-[#C5A059]" />
                Main Gate Security & Verification Post
              </div>
              <h1 className="text-xl sm:text-2xl font-serif font-black text-[#4A151B]">
                Watchman Dashboard: {currentUser?.name}
              </h1>
              <p className="text-xs text-[#6B5E51] mt-0.5">
                Assigned Post: <strong className="text-[#4A151B]">{currentUser?.gateName || 'Main Gate 1 (North Gate)'}</strong>
              </p>
            </div>

            {/* BIG MOBILE-FRIENDLY SCAN BUTTON */}
            <button
              onClick={() => {
                setSelectedPrefillCode('');
                setIsScannerOpen(true);
              }}
              className="w-full sm:w-auto px-6 py-4 bg-[#4A151B] hover:bg-[#360E13] active:bg-[#2B090E] text-white rounded-2xl text-sm font-bold shadow-xl flex items-center justify-center gap-3 transition transform hover:scale-105"
            >
              <QrCode className="w-6 h-6 text-[#D4AF37]" />
              <div className="text-left">
                <span className="block text-xs uppercase tracking-wider text-[#D4AF37]">
                  Tap to Activate
                </span>
                <span className="text-base font-black">SCAN QR CODE</span>
              </div>
            </button>
          </div>

          {/* Quick Gate Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-[#EBE0CD] shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#8C7E6F] uppercase">Currently Outside</span>
                <LogOut className="w-4 h-4 text-blue-600" />
              </div>
              <p className="text-2xl font-black text-blue-700 mt-2 font-mono">{currentlyOutside}</p>
              <span className="text-[10px] text-[#8C7E6F] mt-1 block">Students outside campus</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-[#EBE0CD] shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#8C7E6F] uppercase">Today&apos;s Exits</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-2xl font-black text-emerald-600 mt-2 font-mono">{todayExitsCount}</p>
              <span className="text-[10px] text-[#8C7E6F] mt-1 block">Gate departure scans</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-[#EBE0CD] shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#8C7E6F] uppercase">Today&apos;s Returns</span>
                <LogIn className="w-4 h-4 text-teal-600" />
              </div>
              <p className="text-2xl font-black text-teal-700 mt-2 font-mono">{todayReturnsCount}</p>
              <span className="text-[10px] text-[#8C7E6F] mt-1 block">Safe returns logged</span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-[#EBE0CD] shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#8C7E6F] uppercase">Overdue Students</span>
                <ShieldAlert className="w-4 h-4 text-red-600" />
              </div>
              <p className="text-2xl font-black text-red-600 mt-2 font-mono">{overdueCount}</p>
              <span className="text-[10px] text-[#8C7E6F] mt-1 block">Past scheduled return time</span>
            </div>
          </div>

          {/* Quick Test Outpasses for Watchman */}
          <div className="bg-white rounded-2xl border-2 border-[#C5A059] p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-serif font-bold text-[#4A151B]">
                  Gate Verification Simulation / Quick Action
                </h3>
                <p className="text-xs text-[#6B5E51]">
                  Click to simulate scanning an outpass directly, or click the big &quot;SCAN QR CODE&quot; button above to use camera.
                </p>
              </div>
              <button
                onClick={fetchData}
                className="p-2 text-[#4A151B] hover:bg-[#FAF6F0] rounded-lg transition"
                title="Refresh live status"
              >
                <RefreshCw className="w-4 h-4 text-[#C5A059]" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Ready for Exit sample */}
              <div className="p-4 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD] flex items-center justify-between gap-4">
                <div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    Ready for Exit
                  </span>
                  <h4 className="text-sm font-bold text-[#4A151B] mt-1">Arun Kumar S (920421104001)</h4>
                  <p className="text-[11px] font-mono text-[#8C7E6F]">Pass: DSU-OP-2026-0001</p>
                </div>
                <button
                  onClick={() => handleOpenScannerWithCode('DSU-OP-2026-0001')}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow transition flex items-center gap-1.5 shrink-0"
                >
                  <LogOut className="w-4 h-4" />
                  Allow Exit
                </button>
              </div>

              {/* Outside campus sample */}
              <div className="p-4 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD] flex items-center justify-between gap-4">
                <div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900">
                    Outside Campus
                  </span>
                  <h4 className="text-sm font-bold text-[#4A151B] mt-1">Priya Dharshini R (920421104042)</h4>
                  <p className="text-[11px] font-mono text-[#8C7E6F]">Pass: DSU-OP-2026-0002</p>
                </div>
                <button
                  onClick={() => handleOpenScannerWithCode('DSU-OP-2026-0002')}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow transition flex items-center gap-1.5 shrink-0"
                >
                  <LogIn className="w-4 h-4" />
                  Mark Return
                </button>
              </div>
            </div>
          </div>

          {/* Currently Outside Students List */}
          <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-serif font-bold text-[#4A151B]">
                  Students Currently Outside Campus ({outsideStudents.length})
                </h3>
                <p className="text-xs text-[#6B5E51]">
                  Students whose exit has been logged at campus gates and are awaiting return verification
                </p>
              </div>
              <Link
                href="/watchman/outside"
                className="text-xs font-bold text-[#C5A059] hover:underline"
              >
                View all
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF8F5] text-[#8C7E6F] uppercase text-[10px] font-bold border-b border-[#EBE0CD]">
                  <tr>
                    <th className="p-3">Student</th>
                    <th className="p-3">Outpass ID</th>
                    <th className="p-3">Exit Timestamp</th>
                    <th className="p-3">Expected Return</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5EFE4]">
                  {outsideStudents.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-xs text-[#8C7E6F]">
                        No students are currently marked as outside campus.
                      </td>
                    </tr>
                  ) : (
                    outsideStudents.map((op: any) => {
                      const now = new Date();
                      const scheduled = new Date(`${op.returnDate}T${op.returnTime || '20:00'}:00`);
                      const isOverdue = now > scheduled;

                      return (
                        <tr key={op.id} className="hover:bg-[#FAF8F5] transition">
                          <td className="p-3">
                            <span className="font-bold text-[#4A151B] block">{op.student?.user?.name}</span>
                            <span className="font-mono text-[11px] text-[#786C5E]">
                              {op.student?.registerNumber} • Room {op.student?.roomNumber}
                            </span>
                          </td>
                          <td className="p-3 font-mono font-bold text-[#4A151B]">{op.requestNumber}</td>
                          <td className="p-3 text-[#5C4D3C]">
                            {op.exitRecord
                              ? new Date(op.exitRecord.exitTimestamp).toLocaleString('en-IN', {
                                  dateStyle: 'short',
                                  timeStyle: 'short',
                                })
                              : '—'}
                          </td>
                          <td className="p-3 font-semibold text-[#4A151B]">
                            {op.returnDate} at {op.returnTime}
                            {isOverdue && (
                              <span className="block text-[10px] text-red-600 font-bold">
                                ⚠ OVERDUE!
                              </span>
                            )}
                          </td>
                          <td className="p-3">
                            <StatusBadge status={op.status} />
                          </td>
                          <td className="p-3 text-right">
                            <button
                              onClick={() => handleOpenScannerWithCode(op.requestNumber)}
                              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1 ml-auto"
                            >
                              <LogIn className="w-3.5 h-3.5" />
                              Mark Returned
                            </button>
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

      {/* QR Scanner Modal with Camera and Manual Verify */}
      <QRScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onActionComplete={fetchData}
        prefillCode={selectedPrefillCode}
      />
    </div>
  );
}
