'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Filter,
  UserCheck,
  Building,
  Mail,
  Phone,
  Shield,
  RefreshCw,
  Users,
  AlertCircle,
  CheckCircle2,
  X,
  ArrowRightLeft,
} from 'lucide-react';

export default function FacultyClientView({
  initialFaculty,
  departments,
}: {
  initialFaculty: any[];
  departments: any[];
}) {
  const [facultyList, setFacultyList] = useState(initialFaculty);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [deptFilter, setDeptFilter] = useState('ALL');

  // Reassignment Modal state
  const [isReassignModalOpen, setIsReassignModalOpen] = useState(false);
  const [sourceMentorId, setSourceMentorId] = useState('');
  const [targetMentorId, setTargetMentorId] = useState('');
  const [reassignReason, setReassignReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reassignMsg, setReassignMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const router = useRouter();

  const mentors = facultyList.filter((f) => f.role === 'MENTOR');

  const filteredFaculty = facultyList.filter((f) => {
    if (roleFilter !== 'ALL' && f.role !== roleFilter) return false;
    if (deptFilter !== 'ALL' && f.departmentId !== deptFilter) return false;

    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const matchName = f.name?.toLowerCase().includes(q);
      const matchEmail = f.email?.toLowerCase().includes(q);
      const matchDesig = f.designation?.toLowerCase().includes(q);
      if (!matchName && !matchEmail && !matchDesig) return false;
    }
    return true;
  });

  const handleOpenReassign = (mentorId?: string) => {
    setSourceMentorId(mentorId || (mentors[0]?.id || ''));
    setTargetMentorId(mentors.find((m) => m.id !== mentorId)?.id || '');
    setReassignReason('');
    setReassignMsg(null);
    setIsReassignModalOpen(true);
  };

  const handleReassignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceMentorId || !targetMentorId) {
      setReassignMsg({ type: 'error', text: 'Please select both source and target mentors.' });
      return;
    }

    if (sourceMentorId === targetMentorId) {
      setReassignMsg({ type: 'error', text: 'Target mentor must be different from source mentor.' });
      return;
    }

    try {
      setIsSubmitting(true);
      setReassignMsg(null);

      const res = await fetch('/api/admin/faculty/reassign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceMentorId,
          targetMentorId,
          reassignAll: true,
          reason: reassignReason.trim() || 'Administrative workload redistribution',
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setReassignMsg({ type: 'error', text: data.error || 'Failed to reassign mentees.' });
        setIsSubmitting(false);
        return;
      }

      setReassignMsg({
        type: 'success',
        text: `Successfully transferred ${data.reassignedCount} students! System audit logged.`,
      });
      setTimeout(() => {
        setIsReassignModalOpen(false);
        router.refresh();
      }, 1500);
    } catch (err: any) {
      setReassignMsg({ type: 'error', text: 'Network error. Could not process reassignment.' });
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm space-y-6">
      {/* Filters & Actions */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-[#F5EFE4] pb-4">
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Search */}
          <div className="relative flex-1 sm:w-64">
            <input
              type="text"
              placeholder="Search faculty name, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs border border-[#DEC48E] rounded-lg focus:ring-2 focus:ring-[#C5A059]"
            />
            <Search className="w-3.5 h-3.5 text-[#A89885] absolute left-2.5 top-2.5" />
          </div>

          {/* Role Filter */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-1.5 text-xs border border-[#DEC48E] rounded-lg bg-white text-[#4A151B] font-medium"
          >
            <option value="ALL">All Roles</option>
            <option value="MENTOR">Mentors</option>
            <option value="HOD">HODs</option>
            <option value="ASSISTANT_DIRECTOR">Assistant Director</option>
            <option value="WARDEN">Wardens</option>
            <option value="WATCHMAN">Watchmen</option>
          </select>

          {/* Department Filter */}
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-1.5 text-xs border border-[#DEC48E] rounded-lg bg-white text-[#4A151B] font-medium max-w-[180px]"
          >
            <option value="ALL">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.code} - {d.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 self-end md:self-auto">
          <button
            onClick={() => handleOpenReassign()}
            className="px-4 py-2 bg-[#C5A059] hover:bg-[#b08d48] text-[#4A151B] rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-1.5"
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            Reassign Mentees
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#FAF8F5] text-[#8C7E6F] uppercase text-[10px] font-bold border-b border-[#EBE0CD]">
            <tr>
              <th className="p-3">Faculty / Staff Member</th>
              <th className="p-3">Designation & Role</th>
              <th className="p-3">Department / Hostel</th>
              <th className="p-3">Contact</th>
              <th className="p-3 text-center">Assigned Mentees</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5EFE4]">
            {filteredFaculty.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-xs text-[#8C7E6F]">
                  No faculty records found matching filters.
                </td>
              </tr>
            ) : (
              filteredFaculty.map((f) => (
                <tr key={f.id} className="hover:bg-[#FAF8F5] transition">
                  {/* Name */}
                  <td className="p-3">
                    <span className="font-bold text-[#4A151B] block">{f.name}</span>
                    <span className="text-[11px] text-[#786C5E]">{f.email}</span>
                  </td>

                  {/* Role */}
                  <td className="p-3">
                    <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      f.role === 'MENTOR'
                        ? 'bg-blue-100 text-blue-900 border border-blue-200'
                        : f.role === 'HOD'
                        ? 'bg-purple-100 text-purple-900 border border-purple-200'
                        : f.role === 'ASSISTANT_DIRECTOR'
                        ? 'bg-amber-100 text-amber-900 border border-amber-300'
                        : f.role === 'WARDEN'
                        ? 'bg-teal-100 text-teal-900 border border-teal-200'
                        : 'bg-slate-100 text-slate-800 border border-slate-200'
                    }`}>
                      {f.role.replace(/_/g, ' ')}
                    </span>
                    <p className="text-[11px] text-[#5C4D3C] mt-0.5">{f.designation || 'Staff'}</p>
                  </td>

                  {/* Department */}
                  <td className="p-3">
                    <span className="font-semibold text-[#2D1810] block">
                      {f.department ? `${f.department.name} (${f.department.code})` : f.hostel ? f.hostel.name : 'University Administration'}
                    </span>
                  </td>

                  {/* Contact */}
                  <td className="p-3 text-[#5C4D3C]">
                    <span className="flex items-center gap-1 font-mono text-[11px]">
                      <Phone className="w-3 h-3 text-[#C5A059]" /> {f.mobile || '—'}
                    </span>
                  </td>

                  {/* Mentees Count */}
                  <td className="p-3 text-center">
                    {f.role === 'MENTOR' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FAF6F0] border border-[#DEC48E] text-[#4A151B] font-bold">
                        <Users className="w-3 h-3 text-[#C5A059]" />
                        {f.mentorStudents?.length || 0} students
                      </span>
                    ) : (
                      <span className="text-[#8C7E6F] text-[11px]">—</span>
                    )}
                  </td>

                  {/* Action */}
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {f.role === 'MENTOR' && (f.mentorStudents?.length || 0) > 0 && (
                        <button
                          onClick={() => handleOpenReassign(f.id)}
                          className="px-2.5 py-1 bg-[#FAF6F0] hover:bg-[#F5EDDC] text-[#4A151B] border border-[#DEC48E] rounded text-[11px] font-bold transition"
                          title="Transfer mentees to another faculty"
                        >
                          Reassign
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* REASSIGNMENT MODAL */}
      {isReassignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl border-2 border-[#C5A059] shadow-2xl w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#EBE0CD] pb-3">
              <div className="flex items-center gap-2">
                <ArrowRightLeft className="w-5 h-5 text-[#C5A059]" />
                <h3 className="text-base font-serif font-bold text-[#4A151B]">
                  Reassign Student Mentees
                </h3>
              </div>
              <button
                onClick={() => setIsReassignModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[#6B5E51]">
              Transfer all students assigned under a faculty mentor to another eligible faculty mentor. All pending requests will seamlessly follow the new mentor.
            </p>

            {reassignMsg && (
              <div
                className={`p-3 rounded-xl border text-xs font-semibold flex items-start gap-2 ${
                  reassignMsg.type === 'success'
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                    : 'bg-rose-50 text-rose-900 border-rose-300'
                }`}
              >
                {reassignMsg.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                )}
                <span>{reassignMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleReassignSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-[#4A151B] block mb-1">
                  1. Current Faculty Mentor (Source) *
                </label>
                <select
                  required
                  value={sourceMentorId}
                  onChange={(e) => setSourceMentorId(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl bg-[#FAF8F5] text-[#4A151B] font-semibold"
                >
                  <option value="">Select Mentor to transfer from...</option>
                  {mentors.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.department?.code || 'Gen'}) — {m.mentorStudents?.length || 0} students
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-[#4A151B] block mb-1">
                  2. New Faculty Mentor (Target) *
                </label>
                <select
                  required
                  value={targetMentorId}
                  onChange={(e) => setTargetMentorId(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl bg-[#FAF8F5] text-[#4A151B] font-semibold"
                >
                  <option value="">Select Mentor to assign to...</option>
                  {mentors
                    .filter((m) => m.id !== sourceMentorId)
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.department?.code || 'Gen'}) — Currently {m.mentorStudents?.length || 0} students
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-[#4A151B] block mb-1">
                  3. Reason for Reassignment (Recorded in Audit Log) *
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="e.g. Faculty medical leave, sabbatical, semester workload rebalance"
                  value={reassignReason}
                  onChange={(e) => setReassignReason(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl bg-[#FAF8F5] text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#EBE0CD]">
                <button
                  type="button"
                  onClick={() => setIsReassignModalOpen(false)}
                  className="px-4 py-2 border border-[#DEC48E] rounded-xl font-bold text-[#4A151B]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-[#4A151B] hover:bg-[#360E13] text-white rounded-xl font-bold transition shadow-sm flex items-center gap-1.5"
                >
                  {isSubmitting ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ArrowRightLeft className="w-3.5 h-3.5 text-[#D4AF37]" />
                  )}
                  Execute Reassignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

