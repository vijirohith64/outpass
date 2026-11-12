'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Clock,
  CheckCircle2,
  XCircle,
  FileCheck,
  Search,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import ApprovalActionModal from '@/components/ApprovalActionModal';

export default function WardenClientView({
  initialOutpasses,
  wardenName,
}: {
  initialOutpasses: any[];
  wardenName: string;
}) {
  const [outpasses, setOutpasses] = useState(initialOutpasses);
  const [activeTab, setActiveTab] = useState<'PENDING' | 'READY' | 'OUTSIDE' | 'ALL'>('PENDING');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOutpass, setSelectedOutpass] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const router = useRouter();

  const handleOpenAction = (op: any) => {
    setSelectedOutpass(op);
    setIsModalOpen(true);
  };

  const handleRefresh = () => {
    router.refresh();
  };

  const filtered = outpasses.filter((op) => {
    if (activeTab === 'PENDING' && op.status !== 'PENDING_WARDEN') return false;
    if (activeTab === 'READY' && op.status !== 'READY_FOR_EXIT') return false;
    if (activeTab === 'OUTSIDE' && op.status !== 'OUTSIDE_CAMPUS') return false;

    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const matchName = op.student?.user?.name?.toLowerCase().includes(q);
      const matchReg = op.student?.registerNumber?.toLowerCase().includes(q);
      const matchId = op.requestNumber?.toLowerCase().includes(q);
      const matchRoom = op.student?.roomNumber?.toLowerCase().includes(q);
      if (!matchName && !matchReg && !matchId && !matchRoom) return false;
    }

    return true;
  });

  return (
    <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#F5EFE4] pb-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('PENDING')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              activeTab === 'PENDING'
                ? 'bg-[#4A151B] text-white shadow-sm'
                : 'bg-[#FAF6F0] text-[#5C4D3C] hover:bg-[#F5EDDC]'
            }`}
          >
            Awaiting Hostel Clearance ({outpasses.filter((o) => o.status === 'PENDING_WARDEN').length})
          </button>
          <button
            onClick={() => setActiveTab('READY')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              activeTab === 'READY'
                ? 'bg-[#4A151B] text-white shadow-sm'
                : 'bg-[#FAF6F0] text-[#5C4D3C] hover:bg-[#F5EDDC]'
            }`}
          >
            Ready for Gate Exit ({outpasses.filter((o) => o.status === 'READY_FOR_EXIT').length})
          </button>
          <button
            onClick={() => setActiveTab('OUTSIDE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              activeTab === 'OUTSIDE'
                ? 'bg-[#4A151B] text-white shadow-sm'
                : 'bg-[#FAF6F0] text-[#5C4D3C] hover:bg-[#F5EDDC]'
            }`}
          >
            Currently Outside ({outpasses.filter((o) => o.status === 'OUTSIDE_CAMPUS').length})
          </button>
          <button
            onClick={() => setActiveTab('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              activeTab === 'ALL'
                ? 'bg-[#4A151B] text-white shadow-sm'
                : 'bg-[#FAF6F0] text-[#5C4D3C] hover:bg-[#F5EDDC]'
            }`}
          >
            All Hostels ({outpasses.length})
          </button>
        </div>

        <div className="relative">
          <input
            type="text"
            placeholder="Search student, room number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:w-64 pl-8 pr-3 py-1.5 text-xs border border-[#DEC48E] rounded-lg focus:ring-2 focus:ring-[#C5A059]"
          />
          <Search className="w-3.5 h-3.5 text-[#A89885] absolute left-2.5 top-2.5" />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#FAF8F5] text-[#8C7E6F] uppercase text-[10px] font-bold border-b border-[#EBE0CD]">
            <tr>
              <th className="p-3">Student & Hostel Room</th>
              <th className="p-3">Outpass ID</th>
              <th className="p-3">Academic Approvals</th>
              <th className="p-3">Destination & Return</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Hostel Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5EFE4]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-xs text-[#8C7E6F]">
                  No outpass requests matching current criteria.
                </td>
              </tr>
            ) : (
              filtered.map((op) => {
                const mentorApp = op.approvals?.find((a: any) => a.stage === 'MENTOR');
                const hodApp = op.approvals?.find((a: any) => a.stage === 'HOD');
                const adApp = op.approvals?.find((a: any) => a.stage === 'ASSISTANT_DIRECTOR');

                return (
                  <tr key={op.id} className="hover:bg-[#FAF8F5] transition">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="relative w-9 h-9 rounded-full overflow-hidden border border-[#C5A059] shrink-0 bg-[#FAF6F0]">
                          <Image
                            src={op.student?.photoUrl || '/images/default-avatar.svg'}
                            alt="Student"
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div>
                          <span className="font-bold text-[#4A151B] block">{op.student?.user?.name}</span>
                          <span className="font-mono text-[11px] text-[#786C5E]">
                            {op.student?.registerNumber} • Room {op.student?.roomNumber}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="p-3">
                      <span className="font-mono font-bold text-[#4A151B] block">
                        {op.requestNumber}
                      </span>
                      <span className={`inline-block mt-0.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        op.category === 'DAY_PASS'
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : 'bg-[#F5EDDC] text-[#4A151B] border border-[#C5A059]'
                      }`}>
                        {op.category === 'DAY_PASS' ? '☀️ Day Pass' : '🌙 Regular Outpass'}
                      </span>
                    </td>

                    <td className="p-3">
                      <div className="space-y-0.5 text-[11px]">
                        <span className="text-emerald-700 font-semibold block">
                          ✓ Mentor: {mentorApp?.approverName ? 'Approved' : 'Pending'}
                        </span>
                        {op.category === 'DAY_PASS' ? (
                          <span className="text-slate-500 font-medium italic block">
                            — HOD & AD: Not Required (Day Pass)
                          </span>
                        ) : (
                          <>
                            <span className="text-emerald-700 font-semibold block">
                              ✓ HOD: {hodApp?.approverName ? 'Approved' : 'Pending'}
                            </span>
                            <span className="text-emerald-700 font-semibold block">
                              ✓ AD: {adApp?.approverName ? 'Sanctioned' : 'Pending'}
                            </span>
                          </>
                        )}
                      </div>
                    </td>

                    <td className="p-3">
                      <p className="font-semibold text-[#2D1810]">{op.destination}</p>
                      <p className="text-[11px] text-[#6B5E51] truncate max-w-xs">{op.reason}</p>
                      <span className="text-[10px] text-[#8C7E6F] block mt-0.5">
                        Reporting back: {op.returnDate} at {op.returnTime}
                      </span>
                    </td>

                    <td className="p-3">
                      <StatusBadge status={op.status} />
                    </td>

                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {op.status === 'PENDING_WARDEN' ? (
                          <button
                            onClick={() => handleOpenAction(op)}
                            className="px-3 py-1.5 bg-[#4A151B] hover:bg-[#360E13] text-white rounded-lg text-xs font-bold transition shadow-sm flex items-center gap-1"
                          >
                            <QrCode className="w-3.5 h-3.5 text-[#D4AF37]" />
                            Approve & Issue QR
                          </button>
                        ) : (
                          <Link
                            href={`/student/outpass/${op.requestNumber}`}
                            className="px-3 py-1.5 bg-[#FAF6F0] hover:bg-[#F5EDDC] text-[#4A151B] border border-[#DEC48E] rounded-lg text-xs font-bold transition"
                          >
                            View Outpass
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <ApprovalActionModal
        outpass={selectedOutpass}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleRefresh}
        roleName="Hostel Warden"
      />
    </div>
  );
}

