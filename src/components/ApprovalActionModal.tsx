'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  CheckCircle2,
  XCircle,
  X,
  Clock,
  User,
  MapPin,
  Calendar,
  Building,
  AlertTriangle,
  FileCheck,
} from 'lucide-react';
import StatusBadge from './StatusBadge';

interface ApprovalActionModalProps {
  outpass: any;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  roleName: string;
}

export default function ApprovalActionModal({
  outpass,
  isOpen,
  onClose,
  onSuccess,
  roleName,
}: ApprovalActionModalProps) {
  const [remarks, setRemarks] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [isRejecting, setIsRejecting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen || !outpass) return null;

  const student = outpass.student;
  const approvals = outpass.approvals || [];

  const handleApprove = async () => {
    try {
      setIsSubmitting(true);
      setErrorMsg(null);

      const res = await fetch(`/api/outpasses/${outpass.id}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ remarks: remarks.trim() || undefined }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to approve outpass');
      } else {
        alert(data.message || 'Outpass approved successfully!');
        onSuccess();
        onClose();
      }
    } catch (e: any) {
      setErrorMsg('Failed to process approval');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      setErrorMsg('A rejection reason is mandatory before declining this request.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg(null);

      const res = await fetch(`/api/outpasses/${outpass.id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rejectionReason: rejectionReason.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to reject outpass');
      } else {
        alert('Outpass rejected and student notified.');
        onSuccess();
        onClose();
      }
    } catch (e: any) {
      setErrorMsg('Failed to process rejection');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border-4 border-[#C5A059] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="bg-[#4A151B] text-white px-6 py-4 flex items-center justify-between border-b-2 border-[#C5A059]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-[#D4AF37] uppercase tracking-wider">
                {roleName} Review Panel
              </span>
              <span className="font-mono text-xs bg-[#5C1D24] px-2 py-0.5 rounded text-white font-bold">
                {outpass.requestNumber}
              </span>
            </div>
            <h3 className="text-base font-serif font-bold text-white mt-0.5">
              Outpass Request Review & Decision
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-[#5C1D24] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-5">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl flex items-center gap-2 text-xs text-rose-800 font-medium">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Student details card */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD]">
            <div className="relative w-20 h-24 rounded-lg overflow-hidden border border-[#C5A059] bg-[#FAF6F0] shrink-0">
              <Image
                src={student?.photoUrl || '/images/default-avatar.svg'}
                alt={student?.user?.name || 'Student'}
                fill
                className="object-cover"
              />
            </div>

            <div className="flex-1 grid grid-cols-2 gap-2 text-xs w-full">
              <div>
                <span className="text-[10px] text-[#8C7E6F] uppercase font-bold">Student Name</span>
                <p className="font-bold text-[#4A151B] uppercase">{student?.user?.name}</p>
              </div>
              <div>
                <span className="text-[10px] text-[#8C7E6F] uppercase font-bold">Register Number</span>
                <p className="font-mono font-bold text-[#4A151B]">{student?.registerNumber}</p>
              </div>
              <div>
                <span className="text-[10px] text-[#8C7E6F] uppercase font-bold">Department</span>
                <p className="font-semibold text-[#2D1810]">{student?.department?.code} - {student?.year} ({student?.section})</p>
              </div>
              <div>
                <span className="text-[10px] text-[#8C7E6F] uppercase font-bold">Hostel & Room</span>
                <p className="font-semibold text-[#2D1810]">{student?.hostel?.name} (Rm {student?.roomNumber})</p>
              </div>
              <div>
                <span className="text-[10px] text-[#8C7E6F] uppercase font-bold">Parent Mobile</span>
                <p className="font-semibold text-[#2D1810]">{outpass.parentMobile || student?.parentMobile}</p>
              </div>
              <div>
                <span className="text-[10px] text-[#8C7E6F] uppercase font-bold">Current Stage</span>
                <p className="font-semibold text-[#C5A059]">{outpass.status.replace(/_/g, ' ')}</p>
              </div>
            </div>
          </div>

          {/* Journey details */}
          <div className="p-4 bg-white rounded-xl border border-[#EBE0CD] space-y-2 text-xs">
            <h4 className="font-bold text-[#4A151B] uppercase text-[11px] tracking-wider flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#C5A059]" /> Travel Particulars:
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <p><strong>Reason:</strong> {outpass.reason}</p>
              <p><strong>Destination:</strong> {outpass.destination}</p>
              <p><strong>Departure:</strong> {outpass.departureDate} at {outpass.departureTime}</p>
              <p><strong>Expected Return:</strong> {outpass.returnDate} at {outpass.returnTime}</p>
            </div>
          </div>

          {/* Previous approval chain logs */}
          {approvals.length > 0 && (
            <div className="border border-[#EBE0CD] rounded-xl overflow-hidden text-xs">
              <div className="bg-[#FAF8F5] px-3 py-2 font-bold text-[#4A151B] text-[11px] uppercase border-b border-[#EBE0CD]">
                Previous Stage Approvals Recorded:
              </div>
              <div className="divide-y divide-[#F5EFE4] p-3 space-y-2">
                {approvals.map((app: any) => (
                  <div key={app.id} className="flex items-center justify-between text-[11px]">
                    <div>
                      <span className="font-bold text-[#4A151B]">{app.stage}:</span>{' '}
                      <span className="text-[#5C4D3C]">{app.approverName}</span>
                      {app.remarks && (
                        <p className="text-[10px] italic text-[#8C7E6F] mt-0.5">&quot;{app.remarks}&quot;</p>
                      )}
                    </div>
                    <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded">
                      ✓ {new Date(app.timestamp).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action form */}
          {!isRejecting ? (
            <div className="space-y-3 pt-2">
              <div>
                <label className="text-xs font-bold text-[#4A151B] block mb-1">
                  Approval Remarks / Conditions (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Verified with parent telephonically. Permitted."
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl focus:ring-2 focus:ring-[#C5A059]"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsRejecting(true)}
                  disabled={isSubmitting}
                  className="flex-1 py-3 px-4 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition"
                >
                  <XCircle className="w-4 h-4 text-rose-600" />
                  REJECT OUTPASS
                </button>
                <button
                  type="button"
                  onClick={handleApprove}
                  disabled={isSubmitting}
                  className="flex-1 py-3 px-4 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-md transition"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" />
                  {isSubmitting ? 'Approving...' : 'APPROVE & FORWARD'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3 pt-2 border-t-2 border-rose-300">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-rose-900 block">
                  Mandatory Rejection Reason *
                </label>
                <button
                  type="button"
                  onClick={() => setIsRejecting(false)}
                  className="text-xs text-[#8C7E6F] hover:underline"
                >
                  Cancel Rejection
                </button>
              </div>
              <textarea
                required
                rows={3}
                placeholder="State clearly why this outpass is being declined (e.g. Insufficient attendance, Parent did not answer phone, Ineligible dates)..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-rose-300 rounded-xl focus:ring-2 focus:ring-rose-500 bg-rose-50/30"
              />
              <button
                type="button"
                onClick={handleReject}
                disabled={isSubmitting}
                className="w-full py-3 bg-rose-700 hover:bg-rose-800 text-white rounded-xl text-xs font-bold shadow transition flex items-center justify-center gap-2"
              >
                <XCircle className="w-4 h-4" />
                {isSubmitting ? 'Processing Rejection...' : 'CONFIRM PERMANENT REJECTION'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

