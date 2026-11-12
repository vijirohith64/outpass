'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  Filter,
  ShieldCheck,
  ShieldAlert,
  FileCheck2,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  AlertCircle,
  RotateCcw,
  Edit3,
  Sun,
  CalendarDays,
  X,
  RefreshCw,
  Eye,
  LogOut,
  MapPin,
} from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';

export default function OutpassManagementClient({
  initialOutpasses,
  departments,
}: {
  initialOutpasses: any[];
  departments: any[];
}) {
  const [outpasses, setOutpasses] = useState(initialOutpasses);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [deptFilter, setDeptFilter] = useState('ALL');

  // Override Modal state
  const [selectedOutpass, setSelectedOutpass] = useState<any | null>(null);
  const [isOverrideModalOpen, setIsOverrideModalOpen] = useState(false);
  const [actionType, setActionType] = useState<'APPROVE_ON_BEHALF' | 'REJECT_OVERRIDE' | 'CANCEL_OVERRIDE' | 'REOPEN_OVERRIDE' | 'CORRECT_INFO'>('APPROVE_ON_BEHALF');
  const [targetStage, setTargetStage] = useState('MENTOR');
  const [overrideReason, setOverrideReason] = useState('');
  const [newDestination, setNewDestination] = useState('');
  const [newReason, setNewReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const router = useRouter();

  const handleOpenOverride = (op: any) => {
    setSelectedOutpass(op);
    setOverrideReason('');
    setNewDestination(op.destination || '');
    setNewReason(op.reason || '');
    setStatusMsg(null);
    setActionType('APPROVE_ON_BEHALF');
    setTargetStage(op.currentStage || 'MENTOR');
    setIsOverrideModalOpen(true);
  };

  const handleExecuteOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideReason.trim()) {
      setStatusMsg({ type: 'error', text: 'Mandatory justification/reason is required for administrative overrides.' });
      return;
    }

    try {
      setIsSubmitting(true);
      setStatusMsg(null);

      const res = await fetch(`/api/admin/outpasses/${selectedOutpass.id}/override`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actionType,
          overrideReason: overrideReason.trim(),
          targetStage,
          newDestination: newDestination.trim(),
          newReason: newReason.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatusMsg({ type: 'error', text: data.error || 'Failed to execute administrative override.' });
        setIsSubmitting(false);
        return;
      }

      setStatusMsg({ type: 'success', text: 'Administrative override executed successfully! Audit log created.' });
      setTimeout(() => {
        setIsOverrideModalOpen(false);
        router.refresh();
      }, 1500);
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: 'Network error. Could not execute override.' });
      setIsSubmitting(false);
    }
  };

  const filtered = outpasses.filter((op) => {
    // Category filter
    const cat = op.category || 'REGULAR_OUTPASS';
    if (categoryFilter !== 'ALL' && cat !== categoryFilter) return false;

    // Status filter
    if (statusFilter !== 'ALL') {
      if (statusFilter === 'PENDING' && !op.status.startsWith('PENDING_')) return false;
      if (statusFilter !== 'PENDING' && op.status !== statusFilter) return false;
    }

    // Dept filter
    if (deptFilter !== 'ALL' && op.student?.departmentId !== deptFilter) return false;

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
      {/* Controls & Filters */}
      <div className="flex flex-col gap-4 border-b border-[#F5EFE4] pb-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-72">
            <input
              type="text"
              placeholder="Search by student, Reg No, Outpass ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs border border-[#DEC48E] rounded-lg focus:ring-2 focus:ring-[#C5A059]"
            />
            <Search className="w-3.5 h-3.5 text-[#A89885] absolute left-2.5 top-2.5" />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 text-xs border border-[#DEC48E] rounded-lg bg-white text-[#4A151B] font-medium"
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING">In Approval Queue</option>
              <option value="READY_FOR_EXIT">Ready for Gate Exit</option>
              <option value="OUTSIDE_CAMPUS">Outside Campus</option>
              <option value="RETURNED">Returned</option>
              <option value="REJECTED">Rejected</option>
              <option value="CANCELLED">Cancelled</option>
            </select>

            {/* Department Filter */}
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="px-3 py-1.5 text-xs border border-[#DEC48E] rounded-lg bg-white text-[#4A151B] font-medium max-w-[160px]"
            >
              <option value="ALL">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.code} - {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Pills Filter */}
        <div className="flex items-center gap-2 pt-2 border-t border-[#F5EFE4] text-xs">
          <span className="text-[11px] font-bold text-[#8C7E6F] uppercase tracking-wider mr-1">
            Category:
          </span>
          <button
            onClick={() => setCategoryFilter('ALL')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition ${
              categoryFilter === 'ALL'
                ? 'bg-[#4A151B] text-white'
                : 'bg-[#FAF8F5] text-[#5C4D3C] border border-[#DEC48E] hover:bg-[#F5EDDC]'
            }`}
          >
            All Passes ({outpasses.length})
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
              <th className="p-3">Outpass ID & Type</th>
              <th className="p-3">Destination & Reason</th>
              <th className="p-3">Departure & Return</th>
              <th className="p-3">Current Status</th>
              <th className="p-3 text-right">Admin Controls</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5EFE4]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-xs text-[#8C7E6F]">
                  No outpasses found matching the selected filters.
                </td>
              </tr>
            ) : (
              filtered.map((op) => (
                <tr key={op.id} className="hover:bg-[#FAF8F5] transition">
                  {/* Student */}
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="relative w-8 h-8 rounded-full overflow-hidden border border-[#C5A059] shrink-0 bg-[#FAF6F0]">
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

                  {/* ID & Category */}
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
                    {op.isOverridden && (
                      <span className="inline-block ml-1 px-1.5 py-0.5 bg-purple-100 text-purple-900 text-[9px] font-bold rounded border border-purple-200">
                        Overridden
                      </span>
                    )}
                  </td>

                  {/* Travel */}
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

                  {/* Admin Controls */}
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/student/outpass/${op.requestNumber}`}
                        className="px-2.5 py-1.5 bg-[#FAF6F0] hover:bg-[#F5EDDC] text-[#4A151B] border border-[#DEC48E] rounded-lg text-xs font-bold transition flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Pass
                      </Link>
                      <button
                        onClick={() => handleOpenOverride(op)}
                        className="px-2.5 py-1.5 bg-[#4A151B] hover:bg-[#360E13] text-white rounded-lg text-xs font-bold transition shadow-sm flex items-center gap-1"
                        title="Administrative Override"
                      >
                        <ShieldAlert className="w-3.5 h-3.5 text-[#D4AF37]" />
                        Override
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ADMINISTRATIVE OVERRIDE MODAL */}
      {isOverrideModalOpen && selectedOutpass && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl border-2 border-[#C5A059] shadow-2xl w-full max-w-xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#EBE0CD] pb-3">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-amber-600" />
                <h3 className="text-base font-serif font-bold text-[#4A151B]">
                  Administrative Override Console
                </h3>
              </div>
              <button
                onClick={() => setIsOverrideModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Outpass Snapshot */}
            <div className="p-3.5 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD] text-xs grid grid-cols-2 gap-2">
              <div>
                <span className="text-[10px] text-[#8C7E6F] uppercase font-bold">Request Number:</span>
                <p className="font-mono font-bold text-[#4A151B]">{selectedOutpass.requestNumber}</p>
              </div>
              <div>
                <span className="text-[10px] text-[#8C7E6F] uppercase font-bold">Category:</span>
                <p className="font-bold text-[#4A151B]">
                  {selectedOutpass.category === 'DAY_PASS' ? '☀️ DAY PASS' : '🌙 REGULAR OUTPASS'}
                </p>
              </div>
              <div>
                <span className="text-[10px] text-[#8C7E6F] uppercase font-bold">Student:</span>
                <p className="font-semibold text-[#2D1810]">
                  {selectedOutpass.student?.user?.name} ({selectedOutpass.student?.registerNumber})
                </p>
              </div>
              <div>
                <span className="text-[10px] text-[#8C7E6F] uppercase font-bold">Current State:</span>
                <StatusBadge status={selectedOutpass.status} />
              </div>
            </div>

            {statusMsg && (
              <div
                className={`p-3 rounded-xl border text-xs font-semibold flex items-start gap-2 ${
                  statusMsg.type === 'success'
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                    : 'bg-rose-50 text-rose-900 border-rose-300'
                }`}
              >
                {statusMsg.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                )}
                <span>{statusMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleExecuteOverride} className="space-y-4 text-xs">
              {/* Select Action */}
              <div>
                <label className="font-bold text-[#4A151B] block mb-1">
                  1. Select Administrative Override Action *
                </label>
                <select
                  value={actionType}
                  onChange={(e) => setActionType(e.target.value as any)}
                  className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl bg-[#FAF8F5] text-[#4A151B] font-bold"
                >
                  <option value="APPROVE_ON_BEHALF">
                    ✓ Approve on Behalf of Authority (Mentor / HOD / AD / Warden)
                  </option>
                  <option value="REJECT_OVERRIDE">
                    ✗ Administrative Rejection (Halt workflow immediately)
                  </option>
                  <option value="CANCEL_OVERRIDE">
                    ✕ Cancel Approved Outpass (Invalidate QR code)
                  </option>
                  <option value="REOPEN_OVERRIDE">
                    ↺ Reopen Rejected Outpass (Reset to Mentor stage)
                  </option>
                  <option value="CORRECT_INFO">
                    ✎ Correct Student Travel Destination / Reason
                  </option>
                </select>
              </div>

              {/* Conditional Options */}
              {actionType === 'APPROVE_ON_BEHALF' && (
                <div>
                  <label className="font-bold text-[#4A151B] block mb-1">
                    Approve on Behalf of Which Authority Level?
                  </label>
                  <select
                    value={targetStage}
                    onChange={(e) => setTargetStage(e.target.value)}
                    className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl bg-[#FAF8F5]"
                  >
                    <option value="MENTOR">Faculty Mentor</option>
                    {selectedOutpass.category !== 'DAY_PASS' && (
                      <>
                        <option value="HOD">Head of Department (HOD)</option>
                        <option value="ASSISTANT_DIRECTOR">Assistant Director (AD)</option>
                      </>
                    )}
                    <option value="WARDEN">Hostel Warden (Generates Gate QR Code)</option>
                  </select>
                </div>
              )}

              {actionType === 'CORRECT_INFO' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-[#4A151B] block mb-1">Updated Destination</label>
                    <input
                      type="text"
                      value={newDestination}
                      onChange={(e) => setNewDestination(e.target.value)}
                      className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-[#4A151B] block mb-1">Updated Reason</label>
                    <input
                      type="text"
                      value={newReason}
                      onChange={(e) => setNewReason(e.target.value)}
                      className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl"
                    />
                  </div>
                </div>
              )}

              {/* Mandatory Reason */}
              <div>
                <label className="font-bold text-[#4A151B] block mb-1">
                  2. Mandatory Administrative Justification & Reason *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="State the official university reason for overriding normal clearance protocols (e.g., Emergency family summons verified by phone, Faculty absence authorized by Vice Chancellor, Erroneous entry corrected)"
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl bg-[#FAF8F5] text-xs"
                />
              </div>

              {/* Security Warning Notice */}
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-300 text-[11px] text-amber-900 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <p>
                  <strong>University Compliance Rule:</strong> All administrative overrides are permanently locked into the immutable system audit trail with your admin name, IP, and timestamp.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#EBE0CD]">
                <button
                  type="button"
                  onClick={() => setIsOverrideModalOpen(false)}
                  className="px-4 py-2 border border-[#DEC48E] rounded-xl font-bold text-[#4A151B]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 bg-[#4A151B] hover:bg-[#360E13] text-white rounded-xl font-bold transition shadow-sm flex items-center gap-1.5"
                >
                  {isSubmitting ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
                  )}
                  Confirm Administrative Override
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

