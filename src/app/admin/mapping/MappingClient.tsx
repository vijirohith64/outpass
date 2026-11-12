'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Users,
  Building,
  Award,
  ShieldCheck,
  QrCode,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Search,
  Filter,
  ArrowRightLeft,
  GraduationCap,
} from 'lucide-react';

export default function MappingClient({
  departments,
  hostels,
  mentors,
  hods,
  deans,
  wardens,
  watchmen,
  initialStudents,
}: {
  departments: any[];
  hostels: any[];
  mentors: any[];
  hods: any[];
  deans: any[];
  wardens: any[];
  watchmen: any[];
  initialStudents: any[];
}) {
  const [activeTab, setActiveTab] = useState<'MENTOR' | 'HOD' | 'DEAN' | 'WARDEN' | 'WATCHMAN'>('MENTOR');

  // Mentor -> Students State
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [targetMentorId, setTargetMentorId] = useState(mentors[0]?.id || '');
  const [studentSearch, setStudentSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');

  // HOD -> Department State
  const [selectedDeptId, setSelectedDeptId] = useState(departments[0]?.id || '');
  const [targetHodId, setTargetHodId] = useState(hods[0]?.id || '');

  // Dean -> School State
  const [selectedDeanDeptId, setSelectedDeanDeptId] = useState(departments[0]?.id || '');
  const [targetDeanId, setTargetDeanId] = useState(deans[0]?.id || '');

  // Warden -> Hostel State
  const [selectedHostelId, setSelectedHostelId] = useState(hostels[0]?.id || '');
  const [targetWardenId, setTargetWardenId] = useState(wardens[0]?.id || '');

  // Watchman -> Gate State
  const [selectedWatchmanId, setSelectedWatchmanId] = useState(watchmen[0]?.id || '');
  const [targetGateName, setTargetGateName] = useState('Main Gate 1 (North Gate)');

  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const router = useRouter();

  const filteredStudents = initialStudents.filter((st) => {
    if (deptFilter !== 'ALL' && st.departmentId !== deptFilter) return false;
    if (studentSearch) {
      const q = studentSearch.toLowerCase();
      const matchName = st.user?.name?.toLowerCase().includes(q);
      const matchReg = st.registerNumber?.toLowerCase().includes(q);
      if (!matchName && !matchReg) return false;
    }
    return true;
  });

  const handleSelectAllFiltered = () => {
    const ids = filteredStudents.map((s) => s.id);
    setSelectedStudentIds(Array.from(new Set([...selectedStudentIds, ...ids])));
  };

  const handleDeselectAll = () => {
    setSelectedStudentIds([]);
  };

  const handleExecuteMapping = async (mappingType: string, payload: any) => {
    try {
      setIsSubmitting(true);
      setStatusMsg(null);

      const res = await fetch('/api/admin/mapping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mappingType,
          reason: reason.trim() || 'Super Admin organizational remapping',
          ...payload,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatusMsg({ type: 'error', text: data.error || 'Failed to update mapping.' });
      } else {
        setStatusMsg({ type: 'success', text: data.message || 'Mapping updated successfully!' });
        setReason('');
        if (mappingType === 'ASSIGN_MENTOR') setSelectedStudentIds([]);
        router.refresh();
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Network error processing mapping.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Tab Switcher */}
      <div className="bg-white rounded-2xl border border-[#EBE0CD] p-2 shadow-sm flex flex-wrap gap-2">
        <button
          onClick={() => {
            setActiveTab('MENTOR');
            setStatusMsg(null);
          }}
          className={`flex-1 min-w-[150px] py-3 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
            activeTab === 'MENTOR' ? 'bg-[#4A151B] text-white shadow-md' : 'text-[#5C4D3C] hover:bg-[#FAF6F0]'
          }`}
        >
          <Users className="w-4 h-4 text-[#C5A059]" />
          <span>1. Mentor → Students</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('HOD');
            setStatusMsg(null);
          }}
          className={`flex-1 min-w-[150px] py-3 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
            activeTab === 'HOD' ? 'bg-[#4A151B] text-white shadow-md' : 'text-[#5C4D3C] hover:bg-[#FAF6F0]'
          }`}
        >
          <Building className="w-4 h-4 text-[#C5A059]" />
          <span>2. HOD → Department</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('DEAN');
            setStatusMsg(null);
          }}
          className={`flex-1 min-w-[150px] py-3 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
            activeTab === 'DEAN' ? 'bg-[#4A151B] text-white shadow-md' : 'text-[#5C4D3C] hover:bg-[#FAF6F0]'
          }`}
        >
          <Award className="w-4 h-4 text-[#C5A059]" />
          <span>3. Dean → Faculty / School</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('WARDEN');
            setStatusMsg(null);
          }}
          className={`flex-1 min-w-[150px] py-3 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
            activeTab === 'WARDEN' ? 'bg-[#4A151B] text-white shadow-md' : 'text-[#5C4D3C] hover:bg-[#FAF6F0]'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-[#C5A059]" />
          <span>4. Warden → Hostel</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('WATCHMAN');
            setStatusMsg(null);
          }}
          className={`flex-1 min-w-[150px] py-3 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
            activeTab === 'WATCHMAN' ? 'bg-[#4A151B] text-white shadow-md' : 'text-[#5C4D3C] hover:bg-[#FAF6F0]'
          }`}
        >
          <QrCode className="w-4 h-4 text-[#C5A059]" />
          <span>5. Watchman → Gate Post</span>
        </button>
      </div>

      {statusMsg && (
        <div
          className={`p-4 rounded-xl border text-xs font-semibold flex items-center gap-2.5 animate-in fade-in ${
            statusMsg.type === 'success'
              ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
              : 'bg-rose-50 text-rose-900 border-rose-300'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* TAB 1: MENTOR TO STUDENTS MAPPING */}
      {activeTab === 'MENTOR' && (
        <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm space-y-6">
          <div className="border-b border-[#F5EFE4] pb-4">
            <h2 className="text-base font-serif font-bold text-[#4A151B]">
              Assign Faculty Mentor to Enrolled Students
            </h2>
            <p className="text-xs text-[#6B5E51] mt-0.5">
              Select multiple students and assign them to a designated mentor. Their outpass approval routing will immediately route to this mentor.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Target Mentor Picker */}
            <div className="p-4 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD] space-y-4">
              <h3 className="text-xs font-bold text-[#4A151B] uppercase tracking-wider">
                1. Select Target Faculty Mentor
              </h3>
              <div>
                <select
                  value={targetMentorId}
                  onChange={(e) => setTargetMentorId(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl bg-white text-xs font-bold text-[#4A151B]"
                >
                  {mentors.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.department?.code || 'General'}) — Currently {m.mentorStudents?.length || 0} students
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#4A151B] block mb-1">
                  Audit Remapping Reason
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Workload redistribution, academic cohort allocation"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full p-2 text-xs border border-[#DEC48E] rounded-xl bg-white"
                />
              </div>

              <div className="p-3 bg-white rounded-lg border border-[#DEC48E] text-[11px] text-[#5C4D3C]">
                <strong>Selected:</strong> {selectedStudentIds.length} students ready to map.
              </div>

              <button
                type="button"
                disabled={isSubmitting || selectedStudentIds.length === 0}
                onClick={() =>
                  handleExecuteMapping('ASSIGN_MENTOR', {
                    studentIds: selectedStudentIds,
                    targetMentorId,
                  })
                }
                className="w-full py-2.5 bg-[#4A151B] hover:bg-[#360E13] disabled:opacity-50 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center justify-center gap-2"
              >
                {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ArrowRightLeft className="w-4 h-4 text-[#D4AF37]" />}
                <span>Map {selectedStudentIds.length} Students to Mentor</span>
              </button>
            </div>

            {/* Student Selector */}
            <div className="md:col-span-2 space-y-3">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="relative flex-1 w-full">
                  <input
                    type="text"
                    placeholder="Search by student name or register number..."
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 text-xs border border-[#DEC48E] rounded-lg focus:ring-2 focus:ring-[#C5A059]"
                  />
                  <Search className="w-3.5 h-3.5 text-[#A89885] absolute left-2.5 top-2.5" />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <select
                    value={deptFilter}
                    onChange={(e) => setDeptFilter(e.target.value)}
                    className="px-2.5 py-1.5 text-xs border border-[#DEC48E] rounded-lg bg-white text-[#4A151B]"
                  >
                    <option value="ALL">All Depts</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.code}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={handleSelectAllFiltered}
                    className="px-2.5 py-1.5 text-[11px] font-bold text-[#4A151B] border border-[#DEC48E] rounded-lg hover:bg-[#FAF8F5] whitespace-nowrap"
                  >
                    Select All ({filteredStudents.length})
                  </button>
                  <button
                    type="button"
                    onClick={handleDeselectAll}
                    className="px-2.5 py-1.5 text-[11px] font-bold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                  >
                    Clear
                  </button>
                </div>
              </div>

              {/* Students Checklist */}
              <div className="max-h-96 overflow-y-auto border border-[#EBE0CD] rounded-xl divide-y divide-[#F5EFE4]">
                {filteredStudents.map((st) => (
                  <label
                    key={st.id}
                    className={`flex items-center justify-between p-2.5 hover:bg-[#FAF8F5] cursor-pointer text-xs transition ${
                      selectedStudentIds.includes(st.id) ? 'bg-[#FAF6F0]' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={selectedStudentIds.includes(st.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedStudentIds([...selectedStudentIds, st.id]);
                          } else {
                            setSelectedStudentIds(selectedStudentIds.filter((id) => id !== st.id));
                          }
                        }}
                        className="rounded text-[#4A151B]"
                      />
                      <div>
                        <span className="font-bold text-[#4A151B] block">{st.user?.name}</span>
                        <span className="font-mono text-[11px] text-[#786C5E]">
                          {st.registerNumber} • {st.department?.code} • {st.year}
                        </span>
                      </div>
                    </div>

                    <div className="text-right text-[11px]">
                      <span className="text-[#8C7E6F] block">Current Mentor:</span>
                      <span className="font-semibold text-emerald-800">{st.mentor?.name || 'Unassigned'}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: HOD TO DEPARTMENT MAPPING */}
      {activeTab === 'HOD' && (
        <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm space-y-6">
          <div className="border-b border-[#F5EFE4] pb-4">
            <h2 className="text-base font-serif font-bold text-[#4A151B]">
              Bind Head of Department (HOD) to Academic Department
            </h2>
            <p className="text-xs text-[#6B5E51] mt-0.5">
              Updates the department leadership. All students in this department will automatically update their approval authority.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-[#4A151B] block mb-1">
                  1. Select Department *
                </label>
                <select
                  value={selectedDeptId}
                  onChange={(e) => setSelectedDeptId(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl bg-white text-xs font-semibold"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.code} - {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-[#4A151B] block mb-1">
                  2. Select New Head of Department (HOD) *
                </label>
                <select
                  value={targetHodId}
                  onChange={(e) => setTargetHodId(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl bg-white text-xs font-semibold"
                >
                  {hods.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} ({h.department?.code || 'HOD'}) — Staff ID: {h.staffId || h.username}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-[#4A151B] block mb-1">
                  Justification / Audit Reason
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. New HOD appointed by Vice Chancellor, administrative rotation"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full p-2 text-xs border border-[#DEC48E] rounded-xl"
                />
              </div>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={() =>
                  handleExecuteMapping('ASSIGN_HOD', {
                    departmentId: selectedDeptId,
                    targetHodId,
                  })
                }
                className="px-6 py-2.5 bg-[#4A151B] hover:bg-[#360E13] text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-2"
              >
                {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Building className="w-4 h-4 text-[#D4AF37]" />}
                <span>Assign HOD to Department</span>
              </button>
            </div>

            {/* Current Department Status */}
            <div className="bg-[#FAF8F5] p-5 rounded-2xl border border-[#EBE0CD] space-y-3">
              <h3 className="text-xs font-bold text-[#4A151B] uppercase tracking-wider">
                Current Department Leadership Status
              </h3>
              <div className="space-y-2">
                {departments.map((d) => {
                  const assignedHOD = hods.find((h) => h.id === d.hodUserId || h.departmentId === d.id);
                  return (
                    <div key={d.id} className="p-3 bg-white rounded-xl border border-[#EBE0CD] flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-[#4A151B] block">{d.name} ({d.code})</span>
                        <span className="text-[11px] text-[#786C5E]">Dept ID: {d.id.slice(0, 8)}...</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-[#8C7E6F] uppercase block">Assigned HOD:</span>
                        <span className="font-semibold text-emerald-800">{assignedHOD ? assignedHOD.name : 'Unassigned'}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: DEAN TO FACULTY / SCHOOL MAPPING */}
      {activeTab === 'DEAN' && (
        <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm space-y-6">
          <div className="border-b border-[#F5EFE4] pb-4">
            <h2 className="text-base font-serif font-bold text-[#4A151B]">
              Assign Dean to Faculty / School
            </h2>
            <p className="text-xs text-[#6B5E51] mt-0.5">
              Maps university deans to respective academic schools and programs
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-[#4A151B] block mb-1">
                  1. Select Faculty / School (Department) *
                </label>
                <select
                  value={selectedDeanDeptId}
                  onChange={(e) => setSelectedDeanDeptId(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl bg-white text-xs font-semibold"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.code} - {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-[#4A151B] block mb-1">
                  2. Select Dean / Assistant Director *
                </label>
                <select
                  value={targetDeanId}
                  onChange={(e) => setTargetDeanId(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl bg-white text-xs font-semibold"
                >
                  {deans.map((dn) => (
                    <option key={dn.id} value={dn.id}>
                      {dn.name} ({dn.role}) — Staff ID: {dn.staffId || dn.username}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-[#4A151B] block mb-1">
                  Audit Reason
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Dean appointment, annual academic re-structuring"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full p-2 text-xs border border-[#DEC48E] rounded-xl"
                />
              </div>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={() =>
                  handleExecuteMapping('ASSIGN_DEAN', {
                    departmentId: selectedDeanDeptId,
                    targetDeanId,
                  })
                }
                className="px-6 py-2.5 bg-[#4A151B] hover:bg-[#360E13] text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-2"
              >
                {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Award className="w-4 h-4 text-[#D4AF37]" />}
                <span>Assign Dean to Faculty / School</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: WARDEN TO HOSTEL MAPPING */}
      {activeTab === 'WARDEN' && (
        <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm space-y-6">
          <div className="border-b border-[#F5EFE4] pb-4">
            <h2 className="text-base font-serif font-bold text-[#4A151B]">
              Assign Hostel Warden to Residential Hostel
            </h2>
            <p className="text-xs text-[#6B5E51] mt-0.5">
              Maps residential hostel facilities to wardens responsible for student exit clearance and QR generation
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-[#4A151B] block mb-1">
                  1. Select Hostel Residence *
                </label>
                <select
                  value={selectedHostelId}
                  onChange={(e) => setSelectedHostelId(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl bg-white text-xs font-semibold"
                >
                  {hostels.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} ({h.gender})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-[#4A151B] block mb-1">
                  2. Select Warden *
                </label>
                <select
                  value={targetWardenId}
                  onChange={(e) => setTargetWardenId(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl bg-white text-xs font-semibold"
                >
                  {wardens.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} — Staff ID: {w.staffId || w.username}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-[#4A151B] block mb-1">
                  Audit Reason
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Warden shift rotation, residential block management"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full p-2 text-xs border border-[#DEC48E] rounded-xl"
                />
              </div>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={() =>
                  handleExecuteMapping('ASSIGN_WARDEN', {
                    hostelId: selectedHostelId,
                    targetWardenId,
                  })
                }
                className="px-6 py-2.5 bg-[#4A151B] hover:bg-[#360E13] text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-2"
              >
                {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />}
                <span>Assign Warden to Hostel</span>
              </button>
            </div>

            {/* Current Hostels Status */}
            <div className="bg-[#FAF8F5] p-5 rounded-2xl border border-[#EBE0CD] space-y-3">
              <h3 className="text-xs font-bold text-[#4A151B] uppercase tracking-wider">
                Current Hostel Warden Assignments
              </h3>
              <div className="space-y-2">
                {hostels.map((h) => (
                  <div key={h.id} className="p-3 bg-white rounded-xl border border-[#EBE0CD] flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-[#4A151B] block">{h.name}</span>
                      <span className="text-[11px] text-[#786C5E]">{h.gender} Hostel • {h.block || 'Main Block'}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-[#8C7E6F] uppercase block">Assigned Warden:</span>
                      <span className="font-semibold text-emerald-800">{h.warden ? h.warden.name : 'Unassigned'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: WATCHMAN TO GATE MAPPING */}
      {activeTab === 'WATCHMAN' && (
        <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm space-y-6">
          <div className="border-b border-[#F5EFE4] pb-4">
            <h2 className="text-base font-serif font-bold text-[#4A151B]">
              Assign Campus Watchman to Security Gate Post
            </h2>
            <p className="text-xs text-[#6B5E51] mt-0.5">
              Designate security guards to specific university gates for scanning dynamic outpass QR codes
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-[#4A151B] block mb-1">
                  1. Select Security Watchman *
                </label>
                <select
                  value={selectedWatchmanId}
                  onChange={(e) => setSelectedWatchmanId(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl bg-white text-xs font-semibold"
                >
                  {watchmen.map((wm) => (
                    <option key={wm.id} value={wm.id}>
                      {wm.name} (Current Post: {wm.gateName || 'Unassigned'}) — Staff ID: {wm.staffId || wm.username}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-[#4A151B] block mb-1">
                  2. Assigned Campus Gate Post *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Main Gate 1 (North Gate), South Gate 2, Hostel Gate 3"
                  value={targetGateName}
                  onChange={(e) => setTargetGateName(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#4A151B] block mb-1">
                  Audit Reason
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Weekly security shift rotation, gate duty assignment"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full p-2 text-xs border border-[#DEC48E] rounded-xl"
                />
              </div>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={() =>
                  handleExecuteMapping('ASSIGN_WATCHMAN', {
                    watchmanId: selectedWatchmanId,
                    targetGateName,
                  })
                }
                className="px-6 py-2.5 bg-[#4A151B] hover:bg-[#360E13] text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-2"
              >
                {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <QrCode className="w-4 h-4 text-[#D4AF37]" />}
                <span>Assign Watchman to Gate</span>
              </button>
            </div>

            {/* Watchmen Status */}
            <div className="bg-[#FAF8F5] p-5 rounded-2xl border border-[#EBE0CD] space-y-3">
              <h3 className="text-xs font-bold text-[#4A151B] uppercase tracking-wider">
                Current Campus Gate Deployments
              </h3>
              <div className="space-y-2">
                {watchmen.map((wm) => (
                  <div key={wm.id} className="p-3 bg-white rounded-xl border border-[#EBE0CD] flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-[#4A151B] block">{wm.name}</span>
                      <span className="text-[11px] text-[#786C5E]">Staff ID: {wm.staffId || wm.username}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-[#8C7E6F] uppercase block">Assigned Post:</span>
                      <span className="font-semibold text-emerald-800">{wm.gateName || 'Not Assigned'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

