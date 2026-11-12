'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  FileCheck,
  Search,
  Award,
} from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import ApprovalActionModal from '@/components/ApprovalActionModal';

export default function ADClientView({
  initialOutpasses,
  adName,
}: {
  initialOutpasses: any[];
  adName: string;
}) {
  const [outpasses, setOutpasses] = useState(initialOutpasses);
  const [activeTab, setActiveTab] = useState<'PENDING' | 'SANCTIONED' | 'REJECTED' | 'ALL'>('PENDING');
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
    if (activeTab === 'PENDING' && op.status !== 'PENDING_AD') return false;
    if (
      activeTab === 'SANCTIONED' &&
      !['PENDING_WARDEN', 'READY_FOR_EXIT', 'OUTSIDE_CAMPUS', 'RETURNED'].includes(op.status)
    )
      return false;
    if (activeTab === 'REJECTED' && op.status !== 'REJECTED') return false;

    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const matchName = op.student?.user?.name?.toLowerCase().includes(q);
      const matchReg = op.student?.registerNumber?.toLowerCase().includes(q);
      const matchId = op.requestNumber?.toLowerCase().includes(q);
      const matchDept = op.student?.department?.code?.toLowerCase().includes(q);
      if (!matchName && !matchReg && !matchId && !matchDept) return false;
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
            Awaiting AD Sanction ({outpasses.filter((o) => o.status === 'PENDING_AD').length})
          </button>
          <button
            onClick={() => setActiveTab('SANCTIONED')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              activeTab === 'SANCTIONED'
                ? 'bg-[#4A151B] text-white shadow-sm'
                : 'bg-[#FAF6F0] text-[#5C4D3C] hover:bg-[#F5EDDC]'
            }`}
          >
            Sanctioned & Sent to Warden
          </button>
          <button
            onClick={() => setActiveTab('REJECTED')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              activeTab === 'REJECTED'
                ? 'bg-[#4A151B] text-white shadow-sm'
                : 'bg-[#FAF6F0] text-[#5C4D3C] hover:bg-[#F5EDDC]'
            }`}
          >
            Rejected
          </button>
          <button
            onClick={() => setActiveTab('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              activeTab === 'ALL'
                ? 'bg-[#4A151B] text-white shadow-sm'
                : 'bg-[#FAF6F0] text-[#5C4D3C] hover:bg-[#F5EDDC]'
            }`}
          >
            All Requests ({outpasses.length})
          </button>
        </div>

        <div className="relative">
          <input
            type="text"
            placeholder="Search student, reg no, department..."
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
              <th className="p-3">Student & Dept</th>
              <th className="p-3">Outpass ID</th>
              <th className="p-3">Mentor & HOD Clearances</th>
              <th className="p-3">Travel Particulars</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5EFE4]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-xs text-[#8C7E6F]">
                  No outpass requests requiring AD action.
                </td>
              </tr>
            ) : (
              filtered.map((op) => {
                const mentorApp = op.approvals?.find((a: any) => a.stage === 'MENTOR');
                const hodApp = op.approvals?.find((a: any) => a.stage === 'HOD');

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
                            {op.student?.registerNumber} • {op.student?.department?.code}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="p-3 font-mono font-bold text-[#4A151B]">
                      {op.requestNumber}
                    </td>

                    <td className="p-3">
                      <div className="space-y-0.5 text-[11px]">
                        <span className="text-emerald-700 font-semibold block">
                          ✓ Mentor: {mentorApp?.approverName || 'Approved'}
                        </span>
                        <span className="text-emerald-700 font-semibold block">
                          ✓ HOD: {hodApp?.approverName || 'Approved'}
                        </span>
                      </div>
                    </td>

                    <td className="p-3">
                      <p className="font-semibold text-[#2D1810]">{op.destination}</p>
                      <p className="text-[11px] text-[#6B5E51] truncate max-w-xs">{op.reason}</p>
                      <span className="text-[10px] text-[#8C7E6F] block mt-0.5">
                        {op.departureDate} → {op.returnDate}
                      </span>
                    </td>

                    <td className="p-3">
                      <StatusBadge status={op.status} />
                    </td>

                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {op.status === 'PENDING_AD' ? (
                          <button
                            onClick={() => handleOpenAction(op)}
                            className="px-3 py-1.5 bg-[#4A151B] hover:bg-[#360E13] text-white rounded-lg text-xs font-bold transition shadow-sm flex items-center gap-1"
                          >
                            <FileCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
                            Sanction / Reject
                          </button>
                        ) : (
                          <Link
                            href={`/student/outpass/${op.requestNumber}`}
                            className="px-3 py-1.5 bg-[#FAF6F0] hover:bg-[#F5EDDC] text-[#4A151B] border border-[#DEC48E] rounded-lg text-xs font-bold transition"
                          >
                            View Pass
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
        roleName="Assistant Director"
      />
    </div>
  );
}

