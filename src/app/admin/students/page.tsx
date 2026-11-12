'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  UserPlus,
  Search,
  Filter,
  GraduationCap,
  Building,
  ShieldCheck,
  CheckCircle2,
  X,
  ArrowLeft,
  KeyRound,
  Upload,
  Download,
  FileSpreadsheet,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';

export default function AdminStudentsPage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [hostels, setHostels] = useState<any[]>([]);
  const [faculty, setFaculty] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New Student Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [registerNumber, setRegisterNumber] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [year, setYear] = useState('I Year');
  const [section, setSection] = useState('A');
  const [studentMobile, setStudentMobile] = useState('');
  const [parentMobile, setParentMobile] = useState('');
  const [hostelId, setHostelId] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [mentorId, setMentorId] = useState('');
  const [hodId, setHodId] = useState('');
  const [initialPassword, setInitialPassword] = useState('Password@123');
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Bulk CSV Modal
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [csvContent, setCsvContent] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState<any | null>(null);

  const handleExportCsv = () => {
    if (students.length === 0) return;
    const headers = [
      'Name',
      'RegisterNumber',
      'Department',
      'Year',
      'Section',
      'Hostel',
      'RoomNumber',
      'StudentMobile',
      'ParentMobile',
      'Mentor',
      'HOD',
      'Status',
    ];
    const rows = students.map((s) => [
      `"${s.user?.name || ''}"`,
      `"${s.registerNumber || ''}"`,
      `"${s.department?.name || ''}"`,
      `"${s.year || ''}"`,
      `"${s.section || ''}"`,
      `"${s.hostel?.name || ''}"`,
      `"${s.roomNumber || ''}"`,
      `"${s.studentMobile || ''}"`,
      `"${s.parentMobile || ''}"`,
      `"${s.mentor?.name || ''}"`,
      `"${s.hod?.name || ''}"`,
      `"${s.user?.isActive ? 'Active' : 'Inactive'}"`,
    ]);
    const csvString = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `DSU_Students_Export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvContent.trim()) return;
    try {
      setIsImporting(true);
      setImportResult(null);
      const res = await fetch('/api/admin/students/bulk-import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csvContent: csvContent.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setImportResult({ error: data.error || 'Failed to process CSV import' });
      } else {
        setImportResult(data);
        fetchData();
      }
    } catch (err: any) {
      setImportResult({ error: 'Network error processing bulk import.' });
    } finally {
      setIsImporting(false);
    }
  };

  const router = useRouter();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [uRes, stRes, deptRes, hostRes, facRes] = await Promise.all([
        fetch('/api/auth/me'),
        fetch('/api/admin/students'),
        fetch('/api/admin/departments'),
        fetch('/api/admin/hostels'),
        fetch('/api/admin/users?role=ALL'),
      ]);

      if (uRes.ok) {
        const uData = await uRes.json();
        setCurrentUser(uData.user);
        if (uData.user?.role !== 'SUPER_ADMIN') {
          router.push('/login');
          return;
        }
      }

      if (stRes.ok) {
        const sData = await stRes.json();
        setStudents(sData.students || []);
      }

      if (deptRes.ok) {
        const dData = await deptRes.json();
        setDepartments(dData.departments || []);
        if (dData.departments?.length > 0) {
          setDepartmentId(dData.departments[0].id);
        }
      }

      if (hostRes.ok) {
        const hData = await hostRes.json();
        setHostels(hData.hostels || []);
        if (hData.hostels?.length > 0) {
          setHostelId(hData.hostels[0].id);
        }
      }

      if (facRes.ok) {
        const fData = await facRes.json();
        setFaculty(fData.users || []);
        const firstMentor = fData.users?.find((u: any) => u.role === 'MENTOR');
        const firstHOD = fData.users?.find((u: any) => u.role === 'HOD');
        if (firstMentor) setMentorId(firstMentor.id);
        if (firstHOD) setHodId(firstHOD.id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!mentorId || !hodId || !departmentId || !hostelId) {
      alert('Please select mandatory Department, Hostel, Mentor and HOD.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch('/api/admin/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          registerNumber: registerNumber.trim(),
          departmentId,
          year,
          section,
          studentMobile: studentMobile.trim(),
          parentMobile: parentMobile.trim(),
          hostelId,
          roomNumber: roomNumber.trim(),
          mentorId,
          hodId,
          initialPassword: initialPassword.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Failed to create student account');
      } else {
        alert(data.message || 'Student account created successfully!');
        setIsModalOpen(false);
        // Reset fields
        setName('');
        setRegisterNumber('');
        setStudentMobile('');
        setParentMobile('');
        setRoomNumber('');
        fetchData();
      }
    } catch (err) {
      alert('Error creating student');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredStudents = students.filter((st) => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return (
      st.user?.name?.toLowerCase().includes(q) ||
      st.registerNumber?.toLowerCase().includes(q) ||
      st.department?.code?.toLowerCase().includes(q) ||
      st.hostel?.name?.toLowerCase().includes(q)
    );
  });

  const mentorsList = faculty.filter((u) => u.role === 'MENTOR');
  const hodsList = faculty.filter((u) => u.role === 'HOD');

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
      <Navbar user={currentUser} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar user={currentUser} />

        <main className="flex-1 p-4 sm:p-8 space-y-8 overflow-y-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A151B] hover:text-[#C5A059] transition mb-2"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Admin Console
              </Link>
              <h1 className="text-xl sm:text-2xl font-serif font-black text-[#4A151B]">
                Student Account Management
              </h1>
              <p className="text-xs text-[#6B5E51]">
                Admin-provisioned student accounts with permanent Mentor, HOD, and Hostel mapping ({students.length} students)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleExportCsv}
                className="px-4 py-2.5 bg-white hover:bg-[#FAF6F0] text-[#4A151B] border border-[#DEC48E] rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-1.5"
                title="Download CSV / Excel roster of all enrolled students"
              >
                <Download className="w-4 h-4 text-[#C5A059]" />
                Export CSV / Excel
              </button>

              <button
                onClick={() => {
                  setImportResult(null);
                  setCsvContent('');
                  setIsBulkModalOpen(true);
                }}
                className="px-4 py-2.5 bg-[#FAF6F0] hover:bg-[#F5EDDC] text-[#4A151B] border border-[#C5A059] rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-1.5"
                title="Batch import students from spreadsheet CSV"
              >
                <Upload className="w-4 h-4 text-[#C5A059]" />
                Bulk CSV Import
              </button>

              <button
                onClick={() => setIsModalOpen(true)}
                className="px-5 py-2.5 bg-[#4A151B] hover:bg-[#360E13] text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-2"
              >
                <UserPlus className="w-4 h-4 text-[#D4AF37]" />
                Provision Single Student
              </button>
            </div>
          </div>

          {/* Search bar */}
          <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <input
                  type="text"
                  placeholder="Search student by name, register number, department..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-[#DEC48E] rounded-xl focus:ring-2 focus:ring-[#C5A059]"
                />
                <Search className="w-4 h-4 text-[#A89885] absolute left-3 top-2.5" />
              </div>
              <span className="text-xs text-[#8C7E6F] font-semibold">
                Showing {filteredStudents.length} of {students.length} students
              </span>
            </div>

            {/* Students Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF8F5] text-[#8C7E6F] uppercase text-[10px] font-bold border-b border-[#EBE0CD]">
                  <tr>
                    <th className="p-3">Student</th>
                    <th className="p-3">Register No</th>
                    <th className="p-3">Programme</th>
                    <th className="p-3">Assigned Mentor</th>
                    <th className="p-3">Assigned HOD</th>
                    <th className="p-3">Hostel & Room</th>
                    <th className="p-3">Contacts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5EFE4]">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-xs text-[#8C7E6F]">
                        No students found matching current search.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((st) => (
                      <tr key={st.id} className="hover:bg-[#FAF8F5] transition">
                        <td className="p-3">
                          <div className="flex items-center gap-3">
                            <div className="relative w-9 h-9 rounded-full overflow-hidden border border-[#C5A059] shrink-0 bg-[#FAF6F0]">
                              <Image
                                src={st.photoUrl || '/images/default-avatar.svg'}
                                alt={st.user?.name || 'Student'}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <span className="font-bold text-[#4A151B] block">{st.user?.name}</span>
                          </div>
                        </td>

                        <td className="p-3 font-mono font-bold text-[#4A151B]">
                          {st.registerNumber}
                        </td>

                        <td className="p-3">
                          <span className="font-semibold text-[#2D1810] block">{st.department?.code}</span>
                          <span className="text-[10px] text-[#8C7E6F]">{st.year} ({st.section})</span>
                        </td>

                        <td className="p-3 text-emerald-800 font-semibold">
                          {st.mentor?.name}
                        </td>

                        <td className="p-3 text-[#4A151B] font-semibold">
                          {st.hod?.name}
                        </td>

                        <td className="p-3">
                          <span className="font-semibold text-[#2D1810] block">{st.hostel?.name?.split(' ')[0]}</span>
                          <span className="text-[10px] text-[#8C7E6F]">Rm {st.roomNumber}</span>
                        </td>

                        <td className="p-3 text-[11px] text-[#5C4D3C]">
                          <span className="block">Std: {st.studentMobile}</span>
                          <span className="block text-[#8C7E6F]">Par: {st.parentMobile}</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* New Student Creation Modal */}
          {isModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
              <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border-4 border-[#C5A059] overflow-hidden flex flex-col max-h-[92vh]">
                <div className="bg-[#4A151B] text-white px-6 py-4 flex items-center justify-between border-b-2 border-[#C5A059]">
                  <div className="flex items-center gap-2">
                    <UserPlus className="w-5 h-5 text-[#D4AF37]" />
                    <h3 className="text-base font-serif font-bold text-white">
                      Create College-Provisioned Student Account
                    </h3>
                  </div>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-[#5C1D24] transition"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleCreateStudent} className="p-6 overflow-y-auto space-y-4">
                  <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD] text-xs text-[#6B5E51]">
                    Students cannot register themselves. You are setting up the official university profile with mandatory Mentor, HOD, and Hostel assignments.
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-[#4A151B] block mb-1">
                        Student Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. M. SURESH KUMAR"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl focus:ring-2 focus:ring-[#C5A059]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#4A151B] block mb-1">
                        Register Number (Unique Login Username) *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 920421104050"
                        value={registerNumber}
                        onChange={(e) => setRegisterNumber(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl font-mono focus:ring-2 focus:ring-[#C5A059]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#4A151B] block mb-1">
                        Academic Department *
                      </label>
                      <select
                        required
                        value={departmentId}
                        onChange={(e) => setDepartmentId(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl focus:ring-2 focus:ring-[#C5A059] bg-white"
                      >
                        {departments.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name} ({d.code})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-xs font-bold text-[#4A151B] block mb-1">Year</label>
                        <select
                          value={year}
                          onChange={(e) => setYear(e.target.value)}
                          className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl bg-white"
                        >
                          <option value="I Year">I Year</option>
                          <option value="II Year">II Year</option>
                          <option value="III Year">III Year</option>
                          <option value="IV Year">IV Year</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-bold text-[#4A151B] block mb-1">Section</label>
                        <select
                          value={section}
                          onChange={(e) => setSection(e.target.value)}
                          className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl bg-white"
                        >
                          <option value="A">Sec A</option>
                          <option value="B">Sec B</option>
                          <option value="C">Sec C</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#4A151B] block mb-1">
                        Assigned Faculty Mentor *
                      </label>
                      <select
                        required
                        value={mentorId}
                        onChange={(e) => setMentorId(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl bg-white"
                      >
                        {mentorsList.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name} ({m.designation || 'Faculty Mentor'})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#4A151B] block mb-1">
                        Assigned HOD *
                      </label>
                      <select
                        required
                        value={hodId}
                        onChange={(e) => setHodId(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl bg-white"
                      >
                        {hodsList.map((h) => (
                          <option key={h.id} value={h.id}>
                            {h.name} ({h.designation || 'HOD'})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#4A151B] block mb-1">
                        Assigned Hostel *
                      </label>
                      <select
                        required
                        value={hostelId}
                        onChange={(e) => setHostelId(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl bg-white"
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
                        Room Number *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 104-A"
                        value={roomNumber}
                        onChange={(e) => setRoomNumber(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#4A151B] block mb-1">
                        Student Mobile *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="+91 98401 XXXXX"
                        value={studentMobile}
                        onChange={(e) => setStudentMobile(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#4A151B] block mb-1">
                        Parent / Guardian Mobile *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="+91 94441 XXXXX"
                        value={parentMobile}
                        onChange={(e) => setParentMobile(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-[#4A151B] block mb-1">
                        Initial Temporary Password (Student will be forced to change on 1st login)
                      </label>
                      <input
                        type="text"
                        value={initialPassword}
                        onChange={(e) => setInitialPassword(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl font-mono"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#EBE0CD]">
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="px-4 py-2 border border-[#DEC48E] rounded-xl text-xs font-bold text-[#4A151B]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-6 py-2.5 bg-[#4A151B] text-white rounded-xl text-xs font-bold shadow-md hover:bg-[#360E13] transition"
                    >
                      {submitting ? 'Creating Account...' : 'Provision Student Account'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* BULK CSV IMPORT MODAL */}
          {isBulkModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
              <div className="bg-white rounded-2xl border-2 border-[#C5A059] shadow-2xl w-full max-w-2xl p-6 sm:p-8 space-y-4 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-[#EBE0CD] pb-3">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="w-5 h-5 text-[#C5A059]" />
                    <h3 className="text-base font-serif font-bold text-[#4A151B]">
                      Bulk CSV Student Enrollment
                    </h3>
                  </div>
                  <button
                    onClick={() => setIsBulkModalOpen(false)}
                    className="p-1 rounded-lg hover:bg-slate-100 text-slate-500"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <p className="text-xs text-[#6B5E51]">
                  Paste comma-separated rows or upload a student CSV roster. The system automatically creates login accounts, resolves departments and hostels, maps mentors, and registers accounts.
                </p>

                {importResult && (
                  <div
                    className={`p-3.5 rounded-xl border text-xs font-semibold ${
                      importResult.error
                        ? 'bg-rose-50 text-rose-900 border-rose-300'
                        : 'bg-emerald-50 text-emerald-900 border-emerald-300'
                    }`}
                  >
                    {importResult.error ? (
                      <p>{importResult.error}</p>
                    ) : (
                      <div>
                        <p className="font-bold">
                          ✓ Successfully imported {importResult.importedCount} student accounts!
                        </p>
                        {importResult.skippedCount > 0 && (
                          <p className="text-[11px] text-amber-800 mt-1">
                            Skipped {importResult.skippedCount} existing entries.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <form onSubmit={handleBulkImport} className="space-y-4 text-xs">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="font-bold text-[#4A151B]">
                        CSV Content (Header row included) *
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setCsvContent(
`Name,RegisterNumber,DepartmentCode,Year,Section,HostelName,RoomNumber,StudentMobile,ParentMobile
"Kavitha M","920421104060","CSE","II Year","A","Kaveri Girls Hostel","104","9876543210","9876543211"
"Vignesh K","920421104061","MECH","III Year","B","Bhavani Boys Hostel","312","9876543212","9876543213"`
                          );
                        }}
                        className="text-[11px] text-[#C5A059] font-bold hover:underline"
                      >
                        Load Sample CSV
                      </button>
                    </div>

                    <textarea
                      required
                      rows={8}
                      placeholder="Name,RegisterNumber,DepartmentCode,Year,Section,HostelName,RoomNumber,StudentMobile,ParentMobile&#10;Arun Kumar,920421104055,CSE,II Year,A,Bhavani Boys Hostel,205,9840112345,9444154321"
                      value={csvContent}
                      onChange={(e) => setCsvContent(e.target.value)}
                      className="w-full p-3 border border-[#DEC48E] rounded-xl font-mono text-[11px] bg-[#FAF8F5] focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                    />
                  </div>

                  <div className="p-3 bg-[#FAF6F0] rounded-xl border border-[#EBDBB8] text-[11px] text-[#5C4D3C] space-y-1">
                    <span className="font-bold text-[#4A151B] block">Supported Header Columns:</span>
                    <p className="font-mono text-[10px]">
                      Name, RegisterNumber, DepartmentCode, Year, Section, HostelName, RoomNumber, StudentMobile, ParentMobile
                    </p>
                    <p className="text-[10px] text-[#8C7E6F] mt-1">
                      Department codes (e.g. CSE, ECE, MECH, CIVIL) and Hostel names will be automatically resolved. Default initial password is <code>Password@123</code>.
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#EBE0CD]">
                    <button
                      type="button"
                      onClick={() => setIsBulkModalOpen(false)}
                      className="px-4 py-2 border border-[#DEC48E] rounded-xl font-bold text-[#4A151B]"
                    >
                      Close
                    </button>
                    <button
                      type="submit"
                      disabled={isImporting}
                      className="px-6 py-2.5 bg-[#4A151B] hover:bg-[#360E13] text-white rounded-xl font-bold transition shadow-sm flex items-center gap-1.5"
                    >
                      {isImporting ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5 text-[#D4AF37]" />
                      )}
                      Process CSV Batch Import
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

