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
  Filter,
} from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import ApprovalActionModal from '@/components/ApprovalActionModal';

export default function MentorClientView({
  initialOutpasses,
  mentorName,
}: {
  initialOutpasses: any[];
  mentorName: string;
}) {
  const [outpasses, setOutpasses] = useState(initialOutpasses);
  const [activeTab, setActiveTab] = useState<'PENDING' | 'APPROVED' | 'REJECTED' | 'ALL'>('PENDING');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | 'DAY_PASS' | 'REGULAR_OUTPASS'>('ALL');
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
    // Filter tab
    if (activeTab === 'PENDING' && op.status !== 'PENDING_MENTOR') return false;
    if (
      activeTab === 'APPROVED' &&
      !['PENDING_HOD', 'PENDING_AD', 'PENDING_WARDEN', 'READY_FOR_EXIT', 'OUTSIDE_CAMPUS', 'RETURNED'].includes(op.status)
    )
      return false;
    if (activeTab === 'REJECTED' && op.status !== 'REJECTED') return false;

    // Category filter
    const opCat = op.category || 'REGULAR_OUTPASS';
    if (categoryFilter !== 'ALL' && opCat !== categoryFilter) return false;

    // Search term
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const matchName = op.student?.user?.name?.toLowerCase().includes(q);
      const matchReg = op.student?.registerNumber?.toLowerCase().includes(q);
      const matchId = op.requestNumber?.toLowerCase().includes(q);
      const matchDest = op.destination?.toLowerCase().includes(q);
      if (!matchName && !matchReg && !matchId && !matchDest) return false;
    }

    return true;
  });

  return (
    <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm space-y-6">
      {/* Tabs & Search */}
      <div className="flex flex-col gap-4 border-b border-[#F5EFE4] pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setActiveTab('PENDING')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activeTab === 'PENDING'
                  ? 'bg-[#4A151B] text-white shadow-sm'
                  : 'bg-[#FAF6F0] text-[#5C4D3C] hover:bg-[#F5EDDC]'
              }`}
            >
              Pending Requests ({outpasses.filter((o) => o.status === 'PENDING_MENTOR').length})
            </button>
            <button
              onClick={() => setActiveTab('APPROVED')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activeTab === 'APPROVED'
                  ? 'bg-[#4A151B] text-white shadow-sm'
                  : 'bg-[#FAF6F0] text-[#5C4D3C] hover:bg-[#F5EDDC]'
              }`}
            >
              Approved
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
              All ({outpasses.length})
            </button>
          </div>

          <div className="relative">
            <input
              type="text"
              placeholder="Search student or Outpass ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-64 pl-8 pr-3 py-1.5 text-xs border border-[#DEC48E] rounded-lg focus:ring-2 focus:ring-[#C5A059]"
            />
            <Search className="w-3.5 h-3.5 text-[#A89885] absolute left-2.5 top-2.5" />
          </div>
        </div>

        {/* Category Filters: All, Day Pass, Regular Outpass */}
        <div className="flex items-center gap-2 pt-2 border-t border-[#F5EFE4] text-xs">
          <span className="text-[11px] font-bold text-[#8C7E6F] uppercase tracking-wider mr-1">
            Category Filter:
          </span>
          <button
            onClick={() => setCategoryFilter('ALL')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition ${
              categoryFilter === 'ALL'
                ? 'bg-[#4A151B] text-white'
                : 'bg-[#FAF8F5] text-[#5C4D3C] border border-[#DEC48E] hover:bg-[#F5EDDC]'
            }`}
          >
            All Categories ({outpasses.length})
          </button>
          <button
            onClick={() => setCategoryFilter('DAY_PASS')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition ${
              categoryFilter === 'DAY_PASS'
                ? 'bg-amber-600 text-white'
                : 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100'
            }`}
          >
            ☀️ Day Pass ({outpasses.filter((o) => o.category === 'DAY_PASS').length})
          </button>
          <button
            onClick={() => setCategoryFilter('REGULAR_OUTPASS')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition ${
              categoryFilter === 'REGULAR_OUTPASS'
                ? 'bg-[#4A151B] text-[#D4AF37]'
                : 'bg-[#FAF6F0] text-[#4A151B] border border-[#C5A059] hover:bg-[#F5EDDC]'
            }`}
          >
            🌙 Regular Outpass ({outpasses.filter((o) => (o.category || 'REGULAR_OUTPASS') === 'REGULAR_OUTPASS').length})
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#FAF8F5] text-[#8C7E6F] uppercase text-[10px] font-bold border-b border-[#EBE0CD]">
            <tr>
              <th className="p-3">Student Details</th>
              <th className="p-3">Outpass ID</th>
              <th className="p-3">Reason & Destination</th>
              <th className="p-3">Schedule Window</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5EFE4]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-xs text-[#8C7E6F]">
                  No outpass requests matching current filter.
                </td>
              </tr>
            ) : (
              filtered.map((op) => (
                <tr key={op.id} className="hover:bg-[#FAF8F5] transition">
                  {/* Student */}
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="relative w-9 h-9 rounded-full overflow-hidden border border-[#C5A059] shrink-0 bg-[#FAF6F0]">
                        <Image
                          src={op.student?.photoUrl || '/images/default-avatar.svg'}
                          alt={op.student?.user?.name || 'Student'}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <span className="font-bold text-[#4A151B] block">{op.student?.user?.name}</span>
                        <span className="font-mono text-[11px] text-[#786C5E]">
                          {op.student?.registerNumber} • Rm {op.student?.roomNumber}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Outpass ID & Category */}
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

                  {/* Destination */}
                  <td className="p-3">
                    <p className="font-bold text-[#2D1810]">{op.destination}</p>
                    <p className="text-[11px] text-[#6B5E51] truncate max-w-xs">{op.reason}</p>
                  </td>

                  {/* Schedule */}
                  <td className="p-3 text-[#5C4D3C]">
                    <span className="block font-medium">Out: {op.departureDate} {op.departureTime}</span>
                    <span className="text-[11px] text-[#8C7E6F]">Ret: {op.returnDate} {op.returnTime}</span>
                  </td>

                  {/* Status */}
                  <td className="p-3">
                    <StatusBadge status={op.status} />
                  </td>

                  {/* Action */}
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {op.status === 'PENDING_MENTOR' ? (
                        <button
                          onClick={() => handleOpenAction(op)}
                          className="px-3 py-1.5 bg-[#4A151B] hover:bg-[#360E13] text-white rounded-lg text-xs font-bold transition shadow-sm flex items-center gap-1"
                        >
                          <FileCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
                          Review & Decide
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
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal for Approval & Rejection */}
      <ApprovalActionModal
        outpass={selectedOutpass}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleRefresh}
        roleName="Faculty Mentor"
      />
    </div>
  );
}

