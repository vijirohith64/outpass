'use client';

import React, { useState } from 'react';
import {
  Users,
  Building,
  Award,
  ShieldCheck,
  QrCode,
  Download,
  Key,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Eye,
  Sparkles,
} from 'lucide-react';

export default function StaffCreateClient({
  departments,
  hostels,
  initialStudents,
}: {
  departments: any[];
  hostels: any[];
  initialStudents: any[];
}) {
  const [activeRole, setActiveRole] = useState<'MENTOR' | 'HOD' | 'DEAN' | 'WARDEN' | 'WATCHMAN'>('MENTOR');

  // Form Fields
  const [name, setName] = useState('');
  const [staffId, setStaffId] = useState('');
  const [departmentId, setDepartmentId] = useState(departments[0]?.id || '');
  const [hostelId, setHostelId] = useState(hostels[0]?.id || '');
  const [gateName, setGateName] = useState('Main Gate 1 (North Gate)');
  const [designation, setDesignation] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [customPassword, setCustomPassword] = useState('');
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successResult, setSuccessResult] = useState<any | null>(null);

  // Export State
  const [isExporting, setIsExporting] = useState(false);
  const [exportRoleFilter, setExportRoleFilter] = useState('ALL');

  const handleRoleChange = (role: 'MENTOR' | 'HOD' | 'DEAN' | 'WARDEN' | 'WATCHMAN') => {
    setActiveRole(role);
    setErrorMsg(null);
    setSuccessResult(null);
    if (role === 'MENTOR') setDesignation('Assistant Professor');
    else if (role === 'HOD') setDesignation('Professor & Head of Department');
    else if (role === 'DEAN') setDesignation('Dean - School of Engineering');
    else if (role === 'WARDEN') setDesignation('Residential Hostel Warden');
    else if (role === 'WATCHMAN') setDesignation('Campus Security Guard');
  };

  const handleGenerateRandomPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    let rand = '';
    for (let i = 0; i < 6; i++) {
      rand += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCustomPassword(`DSU@${rand}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !staffId.trim()) {
      setErrorMsg('Staff Name and Staff ID are mandatory fields.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg(null);
      setSuccessResult(null);

      const res = await fetch('/api/admin/staff/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: activeRole,
          name: name.trim(),
          staffId: staffId.trim(),
          departmentId: (activeRole === 'MENTOR' || activeRole === 'HOD' || activeRole === 'DEAN') ? departmentId : null,
          hostelId: activeRole === 'WARDEN' ? hostelId : null,
          gateName: activeRole === 'WATCHMAN' ? gateName : null,
          designation: designation.trim(),
          mobile: mobile.trim(),
          email: email.trim(),
          customPassword: customPassword.trim(),
          assignedStudentIds: activeRole === 'MENTOR' ? selectedStudentIds : [],
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to create staff account.');
      } else {
        setSuccessResult(data.staff);
        // Reset inputs
        setName('');
        setStaffId('');
        setMobile('');
        setEmail('');
        setCustomPassword('');
        setSelectedStudentIds([]);
      }
    } catch (err: any) {
      setErrorMsg('Network error while provisioning staff account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExportStaffCredentials = async () => {
    try {
      setIsExporting(true);

      const res = await fetch('/api/admin/staff/export-credentials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roleFilter: exportRoleFilter,
        }),
      });

      if (!res.ok) {
        alert('Failed to generate staff credentials file.');
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `DSU_Staff_Credentials_${exportRoleFilter}_${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      alert('Error downloading staff credentials.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Role Selection Tabs */}
      <div className="bg-white rounded-2xl border border-[#EBE0CD] p-2 shadow-sm flex flex-wrap gap-2">
        <button
          onClick={() => handleRoleChange('MENTOR')}
          className={`flex-1 min-w-[140px] py-3 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
            activeRole === 'MENTOR'
              ? 'bg-[#4A151B] text-white shadow-md'
              : 'text-[#5C4D3C] hover:bg-[#FAF6F0]'
          }`}
        >
          <Users className="w-4 h-4 text-[#C5A059]" />
          <span>A. Faculty Mentor</span>
        </button>

        <button
          onClick={() => handleRoleChange('HOD')}
          className={`flex-1 min-w-[140px] py-3 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
            activeRole === 'HOD'
              ? 'bg-[#4A151B] text-white shadow-md'
              : 'text-[#5C4D3C] hover:bg-[#FAF6F0]'
          }`}
        >
          <Building className="w-4 h-4 text-[#C5A059]" />
          <span>B. Department Head</span>
        </button>

        <button
          onClick={() => handleRoleChange('DEAN')}
          className={`flex-1 min-w-[140px] py-3 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
            activeRole === 'DEAN'
              ? 'bg-[#4A151B] text-white shadow-md'
              : 'text-[#5C4D3C] hover:bg-[#FAF6F0]'
          }`}
        >
          <Award className="w-4 h-4 text-[#C5A059]" />
          <span>C. Dean of School</span>
        </button>

        <button
          onClick={() => handleRoleChange('WARDEN')}
          className={`flex-1 min-w-[140px] py-3 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
            activeRole === 'WARDEN'
              ? 'bg-[#4A151B] text-white shadow-md'
              : 'text-[#5C4D3C] hover:bg-[#FAF6F0]'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-[#C5A059]" />
          <span>D. Hostel Warden</span>
        </button>

        <button
          onClick={() => handleRoleChange('WATCHMAN')}
          className={`flex-1 min-w-[140px] py-3 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
            activeRole === 'WATCHMAN'
              ? 'bg-[#4A151B] text-white shadow-md'
              : 'text-[#5C4D3C] hover:bg-[#FAF6F0]'
          }`}
        >
          <QrCode className="w-4 h-4 text-[#C5A059]" />
          <span>E. Security Watchman</span>
        </button>
      </div>

      {/* Success Banner if account was just created */}
      {successResult && (
        <div className="bg-white rounded-2xl border-2 border-emerald-500 p-6 shadow-md space-y-4 animate-in fade-in">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-700">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-serif font-bold text-[#4A151B]">
                  Account Created for {successResult.name}!
                </h3>
                <p className="text-xs text-[#6B5E51]">
                  Role: <strong>{successResult.role}</strong> • User must change password on first login
                </p>
              </div>
            </div>

            <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full border border-emerald-200">
              Active Credentials
            </span>
          </div>

          <div className="p-4 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD] text-xs grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <span className="text-[10px] text-[#8C7E6F] uppercase font-bold block">Staff ID (Login ID):</span>
              <p className="font-mono font-bold text-[#4A151B] text-sm mt-0.5">{successResult.loginId}</p>
            </div>
            <div>
              <span className="text-[10px] text-[#8C7E6F] uppercase font-bold block">Temporary Password:</span>
              <p className="font-mono font-bold text-emerald-800 text-sm mt-0.5">{successResult.temporaryPassword}</p>
            </div>
            <div>
              <span className="text-[10px] text-[#8C7E6F] uppercase font-bold block">Designation:</span>
              <p className="font-semibold text-[#2D1810] mt-0.5">{successResult.designation}</p>
            </div>
          </div>
        </div>
      )}

      {/* Form Container */}
      <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 sm:p-8 shadow-sm space-y-6">
        <div className="border-b border-[#F5EFE4] pb-4">
          <span className="text-[10px] font-bold text-[#C5A059] uppercase tracking-wider block">
            Provision Authority Account
          </span>
          <h2 className="text-lg font-serif font-bold text-[#4A151B]">
            Create New {activeRole === 'MENTOR' ? 'Faculty Mentor' : activeRole === 'HOD' ? 'Head of Department' : activeRole === 'DEAN' ? 'Dean of School' : activeRole === 'WARDEN' ? 'Hostel Warden' : 'Gate Watchman'} Account
          </h2>
          <p className="text-xs text-[#6B5E51] mt-0.5">
            Login ID will automatically be set to the Staff ID. The user will be forced to change their password on first login.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl text-xs font-semibold text-rose-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Name */}
            <div>
              <label className="font-bold text-[#4A151B] block mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Dr. K. Ravichandran"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl focus:ring-2 focus:ring-[#C5A059] bg-[#FAF8F5]"
              />
            </div>

            {/* Staff ID */}
            <div>
              <label className="font-bold text-[#4A151B] block mb-1">
                Staff ID (Will be used as Login ID) *
              </label>
              <input
                type="text"
                required
                placeholder={activeRole === 'MENTOR' ? 'e.g. DSU-FAC-0104' : activeRole === 'HOD' ? 'e.g. hod_mech' : activeRole === 'DEAN' ? 'e.g. dean_engg' : activeRole === 'WARDEN' ? 'e.g. warden_hostel3' : 'e.g. watchman_gate3'}
                value={staffId}
                onChange={(e) => setStaffId(e.target.value)}
                className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl font-mono focus:ring-2 focus:ring-[#C5A059] bg-[#FAF8F5]"
              />
            </div>

            {/* Designation */}
            <div>
              <label className="font-bold text-[#4A151B] block mb-1">
                Official Designation *
              </label>
              <input
                type="text"
                required
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl focus:ring-2 focus:ring-[#C5A059]"
              />
            </div>

            {/* Department (for Mentor, HOD, Dean) */}
            {(activeRole === 'MENTOR' || activeRole === 'HOD' || activeRole === 'DEAN') && (
              <div>
                <label className="font-bold text-[#4A151B] block mb-1">
                  Department / School Assignment *
                </label>
                <select
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl bg-white"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.code} - {d.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Hostel (for Warden) */}
            {activeRole === 'WARDEN' && (
              <div>
                <label className="font-bold text-[#4A151B] block mb-1">
                  Assigned Hostel Residence *
                </label>
                <select
                  value={hostelId}
                  onChange={(e) => setHostelId(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl bg-white"
                >
                  {hostels.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} ({h.gender})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Gate Name (for Watchman) */}
            {activeRole === 'WATCHMAN' && (
              <div>
                <label className="font-bold text-[#4A151B] block mb-1">
                  Assigned Gate Post *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Main Gate 1 (North Gate)"
                  value={gateName}
                  onChange={(e) => setGateName(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl"
                />
              </div>
            )}

            {/* Mobile */}
            <div>
              <label className="font-bold text-[#4A151B] block mb-1">
                Official Mobile Number
              </label>
              <input
                type="tel"
                placeholder="+91 9444X XXXXX"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl"
              />
            </div>

            {/* Email */}
            <div>
              <label className="font-bold text-[#4A151B] block mb-1">
                Official University Email
              </label>
              <input
                type="email"
                placeholder="faculty@dsuniversity.ac.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl"
              />
            </div>

            {/* Temporary Password */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-bold text-[#4A151B]">
                  Temporary Password
                </label>
                <button
                  type="button"
                  onClick={handleGenerateRandomPassword}
                  className="text-[10px] text-[#C5A059] font-bold hover:underline flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3" /> Auto-Generate
                </button>
              </div>
              <input
                type="text"
                placeholder="Leave blank to auto-generate"
                value={customPassword}
                onChange={(e) => setCustomPassword(e.target.value)}
                className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl font-mono"
              />
            </div>
          </div>

          {/* Mentor: Optional Student Assignment Box */}
          {activeRole === 'MENTOR' && (
            <div className="p-4 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD] space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-[#4A151B]">
                    Assign Initial Students to this Mentor (Optional)
                  </h4>
                  <p className="text-[11px] text-[#6B5E51]">
                    Select students to immediately map to this new mentor
                  </p>
                </div>
                <span className="text-[11px] font-bold text-[#C5A059]">
                  {selectedStudentIds.length} students selected
                </span>
              </div>

              <div className="max-h-40 overflow-y-auto space-y-1 bg-white p-2 rounded-lg border border-[#DEC48E]">
                {initialStudents.slice(0, 15).map((st) => (
                  <label
                    key={st.id}
                    className="flex items-center gap-2 p-1.5 hover:bg-[#FAF8F5] rounded cursor-pointer text-[11px]"
                  >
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
                    <span className="font-bold text-[#4A151B]">{st.user?.name}</span>
                    <span className="font-mono text-[#786C5E]">({st.registerNumber})</span>
                    <span className="text-[#8C7E6F] text-[10px]">{st.department?.code} - {st.year}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Submit */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#EBE0CD]">
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-[#4A151B] hover:bg-[#360E13] text-white rounded-xl font-bold transition shadow-md flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-[#D4AF37]" />
                  <span>Provisioning Account...</span>
                </>
              ) : (
                <>
                  <Key className="w-4 h-4 text-[#D4AF37]" />
                  <span>Create {activeRole} Account</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Staff Login Credential Export Box */}
      <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-3 border-b border-[#F5EFE4]">
          <div>
            <h3 className="text-base font-serif font-bold text-[#4A151B] flex items-center gap-2">
              <Download className="w-5 h-5 text-[#C5A059]" />
              Download Staff Login Credentials (.xlsx)
            </h3>
            <p className="text-xs text-[#6B5E51]">
              Generate official encrypted staff login credential records for university distribution
            </p>
          </div>

          <button
            type="button"
            disabled={isExporting}
            onClick={handleExportStaffCredentials}
            className="px-5 py-2.5 bg-[#FAF6F0] hover:bg-[#F5EDDC] text-[#4A151B] border-2 border-[#C5A059] rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-2 shrink-0"
          >
            {isExporting ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4 text-[#C5A059]" />
            )}
            <span>DOWNLOAD STAFF LOGIN CREDENTIALS (EXCEL)</span>
          </button>
        </div>

        {/* Filter Selection */}
        <div className="flex items-center gap-2 text-xs flex-wrap">
          <span className="font-bold text-[#8C7E6F] uppercase text-[11px] mr-2">
            Export Scope:
          </span>
          <button
            type="button"
            onClick={() => setExportRoleFilter('ALL')}
            className={`px-3 py-1 rounded-lg font-bold transition ${
              exportRoleFilter === 'ALL'
                ? 'bg-[#4A151B] text-white'
                : 'bg-[#FAF8F5] text-[#5C4D3C] border border-[#DEC48E] hover:bg-[#F5EDDC]'
            }`}
          >
            All Staff Personnel
          </button>
          <button
            type="button"
            onClick={() => setExportRoleFilter('MENTOR')}
            className={`px-3 py-1 rounded-lg font-bold transition ${
              exportRoleFilter === 'MENTOR'
                ? 'bg-[#4A151B] text-white'
                : 'bg-[#FAF8F5] text-[#5C4D3C] border border-[#DEC48E] hover:bg-[#F5EDDC]'
            }`}
          >
            Mentors Only
          </button>
          <button
            type="button"
            onClick={() => setExportRoleFilter('HOD')}
            className={`px-3 py-1 rounded-lg font-bold transition ${
              exportRoleFilter === 'HOD'
                ? 'bg-[#4A151B] text-white'
                : 'bg-[#FAF6F0] text-[#5C4D3C] border border-[#DEC48E] hover:bg-[#F5EDDC]'
            }`}
          >
            HODs Only
          </button>
          <button
            type="button"
            onClick={() => setExportRoleFilter('DEAN')}
            className={`px-3 py-1 rounded-lg font-bold transition ${
              exportRoleFilter === 'DEAN'
                ? 'bg-[#4A151B] text-white'
                : 'bg-[#FAF6F0] text-[#5C4D3C] border border-[#DEC48E] hover:bg-[#F5EDDC]'
            }`}
          >
            Deans Only
          </button>
          <button
            type="button"
            onClick={() => setExportRoleFilter('WARDEN')}
            className={`px-3 py-1 rounded-lg font-bold transition ${
              exportRoleFilter === 'WARDEN'
                ? 'bg-[#4A151B] text-white'
                : 'bg-[#FAF6F0] text-[#5C4D3C] border border-[#DEC48E] hover:bg-[#F5EDDC]'
            }`}
          >
            Wardens Only
          </button>
          <button
            type="button"
            onClick={() => setExportRoleFilter('WATCHMAN')}
            className={`px-3 py-1 rounded-lg font-bold transition ${
              exportRoleFilter === 'WATCHMAN'
                ? 'bg-[#4A151B] text-white'
                : 'bg-[#FAF6F0] text-[#5C4D3C] border border-[#DEC48E] hover:bg-[#F5EDDC]'
            }`}
          >
            Watchmen Only
          </button>
        </div>
      </div>
    </div>
  );
}

