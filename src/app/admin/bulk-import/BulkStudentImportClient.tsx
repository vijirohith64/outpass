'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  FileSpreadsheet,
  Upload,
  Download,
  CheckCircle2,
  AlertCircle,
  XCircle,
  FileText,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
  Building,
  Key,
  Users,
  Eye,
  Filter,
} from 'lucide-react';

export default function BulkStudentImportClient({
  departments,
  hostels,
}: {
  departments: any[];
  hostels: any[];
}) {
  const [file, setFile] = useState<File | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [isCommitting, setIsCommitting] = useState(false);
  const [validationResult, setValidationResult] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'VALID' | 'INVALID'>('VALID');

  // Successful import state
  const [commitResult, setCommitResult] = useState<any | null>(null);
  const [groupByDept, setGroupByDept] = useState(false);
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [yearFilter, setYearFilter] = useState('ALL');
  const [isDownloading, setIsDownloading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setErrorMsg(null);
      setValidationResult(null);
      setCommitResult(null);
    }
  };

  const handleValidate = async () => {
    if (!file) {
      setErrorMsg('Please select an Excel (.xlsx) or CSV file to upload.');
      return;
    }

    try {
      setIsValidating(true);
      setErrorMsg(null);
      setValidationResult(null);
      setCommitResult(null);

      const formData = new FormData();
      formData.append('file', file);
      formData.append('mode', 'validate');

      const res = await fetch('/api/admin/students/bulk-excel', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to validate uploaded file.');
      } else {
        setValidationResult(data);
        if (data.validRecords?.length > 0) {
          setActiveTab('VALID');
        } else {
          setActiveTab('INVALID');
        }
      }
    } catch (err: any) {
      setErrorMsg('Network error while validating file.');
    } finally {
      setIsValidating(false);
    }
  };

  const handleCommit = async () => {
    if (!validationResult?.validRecords || validationResult.validRecords.length === 0) {
      setErrorMsg('No valid student records to import.');
      return;
    }

    try {
      setIsCommitting(true);
      setErrorMsg(null);

      const res = await fetch('/api/admin/students/bulk-excel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'commit',
          validRecords: validationResult.validRecords,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to create student accounts.');
      } else {
        setCommitResult(data);
      }
    } catch (err: any) {
      setErrorMsg('Network error during account creation.');
    } finally {
      setIsCommitting(false);
    }
  };

  // Download Failed Records Excel
  const handleDownloadFailedRecords = async () => {
    if (!validationResult?.invalidRecords || validationResult.invalidRecords.length === 0) return;

    try {
      const res = await fetch('/api/admin/students/export-credentials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          failedRecords: validationResult.invalidRecords,
        }),
      });

      if (!res.ok) {
        alert('Failed to generate failed records file.');
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `DSU_Failed_Student_Records_${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      alert('Error downloading failed records.');
    }
  };

  // Download Student Credentials Excel
  const handleDownloadCredentials = async () => {
    if (!commitResult?.credentials || commitResult.credentials.length === 0) return;

    try {
      setIsDownloading(true);

      const res = await fetch('/api/admin/students/export-credentials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          credentials: commitResult.credentials,
          groupByDepartment: groupByDept,
          departmentFilter: deptFilter,
          yearFilter: yearFilter,
        }),
      });

      if (!res.ok) {
        alert('Failed to download credentials workbook.');
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `DSU_Student_Login_Credentials_${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      alert('Error downloading credentials workbook.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Step 1: Template Download Banner */}
      <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-800 shrink-0">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-serif font-bold text-[#4A151B]">
              Step 1: Download Official Excel Template
            </h2>
            <p className="text-xs text-[#6B5E51] mt-0.5 max-w-xl">
              Contains the mandatory 15 student columns (Register Number, Name, Department, Course, Year, Section, Hostels, Room, Mentors, HOD, Dean).
            </p>
          </div>
        </div>

        <a
          href="/api/admin/students/import-template"
          className="px-5 py-2.5 bg-[#FAF6F0] hover:bg-[#F5EDDC] text-[#4A151B] border-2 border-[#C5A059] rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-2 shrink-0"
        >
          <Download className="w-4 h-4 text-[#C5A059]" />
          Download Excel Template (.xlsx)
        </a>
      </div>

      {/* Step 2: File Upload Box */}
      {!commitResult && (
        <div className="bg-white rounded-2xl border-2 border-dashed border-[#C5A059] p-8 text-center shadow-sm space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#FAF6F0] border border-[#DEC48E] flex items-center justify-center mx-auto text-[#4A151B]">
            <Upload className="w-7 h-7 text-[#C5A059]" />
          </div>

          <div>
            <h3 className="text-base font-serif font-bold text-[#4A151B]">
              Step 2: Upload Completed Student Excel or CSV File
            </h3>
            <p className="text-xs text-[#6B5E51] mt-1">
              Supports <strong>.xlsx</strong> (Microsoft Excel) and <strong>.csv</strong> files up to 25 MB
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-5 py-2.5 bg-white text-[#4A151B] border border-[#DEC48E] hover:bg-[#FAF8F5] rounded-xl text-xs font-bold transition shadow-sm"
            >
              Browse Computer File
            </button>

            {file && (
              <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-emerald-600" />
                {file.name} ({(file.size / 1024).toFixed(1)} KB)
              </span>
            )}

            <button
              type="button"
              disabled={!file || isValidating}
              onClick={handleValidate}
              className="px-6 py-2.5 bg-[#4A151B] hover:bg-[#360E13] disabled:opacity-50 text-white rounded-xl text-xs font-bold transition shadow-md flex items-center gap-2"
            >
              {isValidating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-[#D4AF37]" />
                  <span>Validating Rows...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                  <span>Validate & Preview File</span>
                </>
              )}
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl text-xs font-semibold text-rose-800 flex items-center justify-center gap-2 max-w-xl mx-auto">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>
      )}

      {/* Step 3: Validation Preview & Confirmation */}
      {validationResult && !commitResult && (
        <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm space-y-6 animate-in fade-in">
          {/* Summary Cards */}
          <div>
            <h3 className="text-base font-serif font-bold text-[#4A151B] mb-3">
              Step 3: Verification & Pre-Import Audit
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD]">
                <span className="text-[10px] font-bold text-[#8C7E6F] uppercase block">Total Rows Read</span>
                <p className="text-2xl font-black text-[#4A151B] mt-1">{validationResult.summary?.total || 0}</p>
                <span className="text-[10px] text-[#6B5E51] mt-0.5 block">File records parsed</span>
              </div>

              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200">
                <span className="text-[10px] font-bold text-emerald-800 uppercase block">Valid Records</span>
                <p className="text-2xl font-black text-emerald-800 mt-1">{validationResult.summary?.validCount || 0}</p>
                <span className="text-[10px] text-emerald-700 mt-0.5 block">Ready for account creation</span>
              </div>

              <div className="p-4 bg-amber-50 rounded-xl border border-amber-200">
                <span className="text-[10px] font-bold text-amber-800 uppercase block">Duplicate Records</span>
                <p className="text-2xl font-black text-amber-900 mt-1">{validationResult.summary?.duplicateCount || 0}</p>
                <span className="text-[10px] text-amber-700 mt-0.5 block">Existing in DB / file</span>
              </div>

              <div className="p-4 bg-rose-50 rounded-xl border border-rose-200">
                <span className="text-[10px] font-bold text-rose-800 uppercase block">Invalid / Errors</span>
                <p className="text-2xl font-black text-rose-800 mt-1">{validationResult.summary?.invalidCount || 0}</p>
                <span className="text-[10px] text-rose-700 mt-0.5 block">Requires correction</span>
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-[#FAF6F0] rounded-xl border border-[#DEC48E]">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('VALID')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  activeTab === 'VALID'
                    ? 'bg-[#4A151B] text-white shadow-sm'
                    : 'bg-white text-[#5C4D3C] hover:bg-[#FAF8F5]'
                }`}
              >
                Valid Records Preview ({validationResult.validRecords?.length || 0})
              </button>
              <button
                onClick={() => setActiveTab('INVALID')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  activeTab === 'INVALID'
                    ? 'bg-rose-700 text-white shadow-sm'
                    : 'bg-white text-rose-800 hover:bg-rose-50'
                }`}
              >
                Failed / Invalid Rows ({validationResult.invalidRecords?.length || 0})
              </button>
            </div>

            <div className="flex items-center gap-3">
              {validationResult.invalidRecords?.length > 0 && (
                <button
                  type="button"
                  onClick={handleDownloadFailedRecords}
                  className="px-3 py-1.5 bg-white text-rose-800 border border-rose-300 hover:bg-rose-50 rounded-lg text-xs font-bold transition flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Failed Records (.xlsx)
                </button>
              )}

              <button
                type="button"
                disabled={isCommitting || validationResult.validRecords?.length === 0}
                onClick={handleCommit}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition shadow-md flex items-center gap-2"
              >
                {isCommitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Creating Student Accounts...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirm & Create {validationResult.validRecords?.length || 0} Accounts</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Tab 1: Valid Records Table */}
          {activeTab === 'VALID' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF8F5] text-[#8C7E6F] uppercase text-[10px] font-bold border-b border-[#EBE0CD]">
                  <tr>
                    <th className="p-2.5">Student Name</th>
                    <th className="p-2.5">Register Number (Login ID)</th>
                    <th className="p-2.5">Department</th>
                    <th className="p-2.5">Year & Section</th>
                    <th className="p-2.5">Hostel & Room</th>
                    <th className="p-2.5">Assigned Authorities</th>
                    <th className="p-2.5">Auto Credentials</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5EFE4]">
                  {validationResult.validRecords?.map((r: any, idx: number) => (
                    <tr key={idx} className="hover:bg-[#FAF8F5]">
                      <td className="p-2.5 font-bold text-[#4A151B]">{r.studentName}</td>
                      <td className="p-2.5 font-mono font-bold text-[#4A151B]">{r.registerNumber}</td>
                      <td className="p-2.5">{r.departmentCode}</td>
                      <td className="p-2.5">{r.year} - Sec {r.section}</td>
                      <td className="p-2.5">{r.hostelName} (#{r.roomNumber})</td>
                      <td className="p-2.5 text-[11px] text-[#5C4D3C]">
                        <div>Mentor: {r.mentorName}</div>
                        <div>HOD: {r.hodName}</div>
                      </td>
                      <td className="p-2.5">
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                          Login ID: {r.registerNumber}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Tab 2: Invalid Records Table */}
          {activeTab === 'INVALID' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-rose-50 text-rose-900 uppercase text-[10px] font-bold border-b border-rose-200">
                  <tr>
                    <th className="p-2.5">Row #</th>
                    <th className="p-2.5">Register Number</th>
                    <th className="p-2.5">Student Name</th>
                    <th className="p-2.5">Identified Issues & Validation Errors</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rose-100">
                  {validationResult.invalidRecords?.map((inv: any, idx: number) => (
                    <tr key={idx} className="hover:bg-rose-50/50">
                      <td className="p-2.5 font-mono font-bold text-rose-800">#{inv.rowNumber}</td>
                      <td className="p-2.5 font-mono">{inv.data['Register Number'] || inv.data['registerNumber'] || '—'}</td>
                      <td className="p-2.5 font-bold text-[#4A151B]">{inv.data['Student Name'] || inv.data['studentName'] || '—'}</td>
                      <td className="p-2.5">
                        <ul className="list-disc list-inside text-rose-700 text-[11px] space-y-0.5">
                          {inv.errors.map((err: string, eIdx: number) => (
                            <li key={eIdx}>{err}</li>
                          ))}
                        </ul>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Step 4: SUCCESS SCREEN WITH CREDENTIALS EXPORT */}
      {commitResult && (
        <div className="bg-white rounded-2xl border-2 border-emerald-500 p-8 shadow-xl space-y-6 animate-in zoom-in-95">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-full bg-emerald-100 border-2 border-emerald-500 flex items-center justify-center mx-auto text-emerald-700 shadow-md">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-serif font-black text-[#4A151B]">
              Bulk Import Successfully Completed!
            </h2>
            <p className="text-xs text-[#6B5E51] max-w-lg mx-auto">
              Successfully generated <strong>{commitResult.createdCount}</strong> new student accounts. Each account is configured with Login ID = Register Number, temporary password, and mandatory password reset on 1st login.
            </p>
          </div>

          {/* Credential Export Control Box */}
          <div className="p-6 bg-[#FAF8F5] rounded-2xl border-2 border-[#C5A059] space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-[#EBE0CD]">
              <div>
                <h3 className="text-sm font-serif font-bold text-[#4A151B] flex items-center gap-2">
                  <Key className="w-4 h-4 text-[#C5A059]" />
                  Download Student Login ID & Temporary Passwords (Excel)
                </h3>
                <p className="text-xs text-[#6B5E51]">
                  Official encrypted export for university distribution to enrolled students
                </p>
              </div>

              {/* Download Button */}
              <button
                type="button"
                onClick={handleDownloadCredentials}
                disabled={isDownloading}
                className="px-6 py-3 bg-[#4A151B] hover:bg-[#360E13] text-white rounded-xl text-xs font-bold transition shadow-lg flex items-center gap-2 shrink-0"
              >
                {isDownloading ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-[#D4AF37]" />
                ) : (
                  <Download className="w-4 h-4 text-[#D4AF37]" />
                )}
                <span>DOWNLOAD STUDENT LOGIN ID & PASSWORD (EXCEL)</span>
              </button>
            </div>

            {/* Export Filtering & Options */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs pt-2">
              <div>
                <label className="font-bold text-[#4A151B] block mb-1">Filter by Department</label>
                <select
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="w-full px-3 py-1.5 border border-[#DEC48E] rounded-lg bg-white"
                >
                  <option value="ALL">All Departments</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.code}>
                      {d.code} - {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-[#4A151B] block mb-1">Filter by Academic Year</label>
                <select
                  value={yearFilter}
                  onChange={(e) => setYearFilter(e.target.value)}
                  className="w-full px-3 py-1.5 border border-[#DEC48E] rounded-lg bg-white"
                >
                  <option value="ALL">All Years</option>
                  <option value="I Year">I Year</option>
                  <option value="II Year">II Year</option>
                  <option value="III Year">III Year</option>
                  <option value="IV Year">IV Year</option>
                </select>
              </div>

              <div className="flex items-center gap-2 pt-5">
                <input
                  type="checkbox"
                  id="groupByDept"
                  checked={groupByDept}
                  onChange={(e) => setGroupByDept(e.target.checked)}
                  className="w-4 h-4 text-[#4A151B] border-[#DEC48E] rounded focus:ring-[#C5A059]"
                />
                <label htmlFor="groupByDept" className="font-bold text-[#4A151B] cursor-pointer">
                  Generate separate Excel sheet per department
                </label>
              </div>
            </div>
          </div>

          {/* Quick Nav Options */}
          <div className="flex items-center justify-center gap-4 pt-4 border-t border-[#EBE0CD]">
            <button
              onClick={() => {
                setFile(null);
                setValidationResult(null);
                setCommitResult(null);
              }}
              className="px-4 py-2 border border-[#DEC48E] rounded-xl text-xs font-bold text-[#4A151B] hover:bg-[#FAF8F5]"
            >
              Import Another File
            </button>
            <Link
              href="/admin/students"
              className="px-5 py-2 bg-[#FAF6F0] hover:bg-[#F5EDDC] text-[#4A151B] border border-[#C5A059] rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-1.5"
            >
              <Users className="w-4 h-4 text-[#C5A059]" />
              View Student Management Directory
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

