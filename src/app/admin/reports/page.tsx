'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  BarChart3,
  Download,
  Printer,
  Search,
  Filter,
  ArrowLeft,
  Calendar,
  Building,
  FileSpreadsheet,
  FileCheck,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import StatusBadge from '@/components/StatusBadge';

export default function AdminReportsPage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [reportsData, setReportsData] = useState<any>(null);
  const [departments, setDepartments] = useState<any[]>([]);
  const [hostels, setHostels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedHostel, setSelectedHostel] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  const router = useRouter();

  useEffect(() => {
    fetchInitial();
  }, []);

  const fetchInitial = async () => {
    try {
      const [uRes, dRes, hRes] = await Promise.all([
        fetch('/api/auth/me'),
        fetch('/api/admin/departments'),
        fetch('/api/admin/hostels'),
      ]);

      if (uRes.ok) {
        const uData = await uRes.json();
        setCurrentUser(uData.user);
        if (uData.user?.role !== 'SUPER_ADMIN') {
          router.push('/login');
          return;
        }
      }

      if (dRes.ok) {
        const dData = await dRes.json();
        setDepartments(dData.departments || []);
      }

      if (hRes.ok) {
        const hData = await hRes.json();
        setHostels(hData.hostels || []);
      }

      await fetchReports();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchReports = async () => {
    try {
      const params = new URLSearchParams();
      if (selectedDept !== 'ALL') params.append('departmentId', selectedDept);
      if (selectedHostel !== 'ALL') params.append('hostelId', selectedHostel);
      if (selectedStatus !== 'ALL') params.append('status', selectedStatus);

      const res = await fetch(`/api/admin/reports?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setReportsData(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (!loading) {
      fetchReports();
    }
  }, [selectedDept, selectedHostel, selectedStatus]);

  // Export to Excel CSV
  const handleExportCSV = () => {
    if (!reportsData?.outpasses) return;

    const headers = [
      'Request Number',
      'Student Name',
      'Register Number',
      'Department',
      'Year',
      'Hostel',
      'Room',
      'Reason',
      'Destination',
      'Departure Date',
      'Departure Time',
      'Return Date',
      'Return Time',
      'Status',
      'Exit Timestamp',
      'Return Timestamp',
    ];

    const rows = reportsData.outpasses.map((op: any) => [
      `"${op.requestNumber}"`,
      `"${op.student?.user?.name || ''}"`,
      `"${op.student?.registerNumber || ''}"`,
      `"${op.student?.department?.code || ''}"`,
      `"${op.student?.year || ''}"`,
      `"${op.student?.hostel?.name || ''}"`,
      `"${op.student?.roomNumber || ''}"`,
      `"${(op.reason || '').replace(/"/g, '""')}"`,
      `"${(op.destination || '').replace(/"/g, '""')}"`,
      `"${op.departureDate}"`,
      `"${op.departureTime}"`,
      `"${op.returnDate}"`,
      `"${op.returnTime}"`,
      `"${op.status}"`,
      `"${op.exitRecord ? new Date(op.exitRecord.exitTimestamp).toISOString() : ''}"`,
      `"${op.returnRecord ? new Date(op.returnRecord.returnTimestamp).toISOString() : ''}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r: any[]) => r.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `DSU_Outpass_Report_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  const outpasses = reportsData?.outpasses || [];
  const summary = reportsData?.summary || { total: 0, approved: 0, rejected: 0, outside: 0, returned: 0 };
  const deptStats = reportsData?.deptStats || [];
  const hostelStats = reportsData?.hostelStats || [];

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
      <Navbar user={currentUser} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar user={currentUser} />

        <main className="flex-1 p-4 sm:p-8 space-y-8 overflow-y-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 no-print">
            <div>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A151B] hover:text-[#C5A059] transition mb-2"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Admin Console
              </Link>
              <h1 className="text-xl sm:text-2xl font-serif font-black text-[#4A151B]">
                University Outpass Analytics & Reports
              </h1>
              <p className="text-xs text-[#6B5E51]">
                Official audit and compliance reporting for Dhanalakshmi Srinivasan University
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleExportCSV}
                className="px-4 py-2.5 bg-white text-[#4A151B] border border-[#C5A059] rounded-xl text-xs font-bold shadow-sm hover:bg-[#FAF6F0] transition flex items-center gap-2"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                Export Excel (CSV)
              </button>
              <button
                onClick={handlePrint}
                className="px-4 py-2.5 bg-[#4A151B] text-white rounded-xl text-xs font-bold shadow-md hover:bg-[#360E13] transition flex items-center gap-2"
              >
                <Printer className="w-4 h-4 text-[#D4AF37]" />
                Print / Save PDF
              </button>
            </div>
          </div>

          {/* Printable Report Header */}
          <div className="hidden print:block text-center border-b-2 border-[#4A151B] pb-4 mb-4">
            <h1 className="text-2xl font-serif font-black text-[#4A151B]">
              DHANALAKSHMI SRINIVASAN UNIVERSITY
            </h1>
            <p className="text-xs text-[#6B5E51]">
              DIGITAL OUTPASS MANAGEMENT SYSTEM — OFFICIAL AUDIT REPORT
            </p>
            <p className="text-[10px] text-gray-500 mt-1">
              Generated on {new Date().toLocaleString('en-IN')} by {currentUser?.name}
            </p>
          </div>

          {/* KPI Statistics */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            <div className="bg-white p-4 rounded-xl border border-[#EBE0CD] shadow-sm">
              <span className="text-[10px] font-bold text-[#8C7E6F] uppercase block">Total Generated</span>
              <p className="text-2xl font-black text-[#4A151B] mt-1 font-mono">{summary.total}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-[#EBE0CD] shadow-sm">
              <span className="text-[10px] font-bold text-[#8C7E6F] uppercase block">Fully Approved</span>
              <p className="text-2xl font-black text-emerald-600 mt-1 font-mono">{summary.approved}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-[#EBE0CD] shadow-sm">
              <span className="text-[10px] font-bold text-[#8C7E6F] uppercase block">Rejected Requests</span>
              <p className="text-2xl font-black text-rose-600 mt-1 font-mono">{summary.rejected}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-[#EBE0CD] shadow-sm">
              <span className="text-[10px] font-bold text-[#8C7E6F] uppercase block">Currently Outside</span>
              <p className="text-2xl font-black text-blue-700 mt-1 font-mono">{summary.outside}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-[#EBE0CD] shadow-sm col-span-2 sm:col-span-1">
              <span className="text-[10px] font-bold text-[#8C7E6F] uppercase block">Completed Returns</span>
              <p className="text-2xl font-black text-teal-700 mt-1 font-mono">{summary.returned}</p>
            </div>
          </div>

          {/* Department & Hostel breakdown cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 no-print">
            <div className="bg-white p-6 rounded-2xl border border-[#EBE0CD] shadow-sm space-y-3">
              <h3 className="text-sm font-serif font-bold text-[#4A151B] uppercase tracking-wider flex items-center gap-2">
                <Building className="w-4 h-4 text-[#C5A059]" />
                Department Outpass Distribution
              </h3>
              <div className="space-y-2">
                {deptStats.map((d: any) => (
                  <div key={d.name} className="flex items-center justify-between text-xs">
                    <span className="text-[#5C4D3C] font-semibold">{d.fullName} ({d.name})</span>
                    <span className="font-mono font-bold text-[#4A151B] bg-[#FAF8F5] px-2 py-0.5 rounded border border-[#EBE0CD]">
                      {d.count} passes
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-[#EBE0CD] shadow-sm space-y-3">
              <h3 className="text-sm font-serif font-bold text-[#4A151B] uppercase tracking-wider flex items-center gap-2">
                <Building className="w-4 h-4 text-[#C5A059]" />
                Hostel Outpass Volume
              </h3>
              <div className="space-y-2">
                {hostelStats.map((h: any) => (
                  <div key={h.name} className="flex items-center justify-between text-xs">
                    <span className="text-[#5C4D3C] font-semibold">{h.name}</span>
                    <span className="font-mono font-bold text-[#4A151B] bg-[#FAF8F5] px-2 py-0.5 rounded border border-[#EBE0CD]">
                      {h.count} passes
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="bg-white rounded-2xl border border-[#EBE0CD] p-5 shadow-sm space-y-4 no-print">
            <div className="flex items-center gap-2 text-xs font-bold text-[#4A151B]">
              <Filter className="w-4 h-4 text-[#C5A059]" />
              Filter Outpass Records:
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-[#8C7E6F] uppercase mb-1">
                  Department
                </label>
                <select
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl bg-white"
                >
                  <option value="ALL">All Departments</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#8C7E6F] uppercase mb-1">
                  Hostel
                </label>
                <select
                  value={selectedHostel}
                  onChange={(e) => setSelectedHostel(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl bg-white"
                >
                  <option value="ALL">All Hostels</option>
                  {hostels.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#8C7E6F] uppercase mb-1">
                  Lifecycle Status
                </label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DEC48E] rounded-xl bg-white"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="PENDING_MENTOR">Pending Mentor</option>
                  <option value="PENDING_HOD">Pending HOD</option>
                  <option value="PENDING_AD">Pending AD</option>
                  <option value="PENDING_WARDEN">Pending Warden</option>
                  <option value="READY_FOR_EXIT">Ready for Exit (Active QR)</option>
                  <option value="OUTSIDE_CAMPUS">Outside Campus</option>
                  <option value="RETURNED">Returned</option>
                  <option value="REJECTED">Rejected</option>
                </select>
              </div>
            </div>
          </div>

          {/* Data Table */}
          <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-[#4A151B]">
                Matching University Records: {outpasses.length} entries
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF8F5] text-[#8C7E6F] uppercase text-[10px] font-bold border-b border-[#EBE0CD]">
                  <tr>
                    <th className="p-2.5">Pass ID</th>
                    <th className="p-2.5">Student Details</th>
                    <th className="p-2.5">Dept / Hostel</th>
                    <th className="p-2.5">Destination & Reason</th>
                    <th className="p-2.5">Departure</th>
                    <th className="p-2.5">Return Date</th>
                    <th className="p-2.5">Status</th>
                    <th className="p-2.5">Gate Record</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5EFE4]">
                  {outpasses.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-xs text-[#8C7E6F]">
                        No outpass records found matching the specified filters.
                      </td>
                    </tr>
                  ) : (
                    outpasses.map((op: any) => (
                      <tr key={op.id} className="hover:bg-[#FAF8F5] transition">
                        <td className="p-2.5 font-mono font-bold text-[#4A151B]">
                          <Link
                            href={`/student/outpass/${op.requestNumber}`}
                            className="hover:underline"
                          >
                            {op.requestNumber}
                          </Link>
                        </td>
                        <td className="p-2.5">
                          <span className="font-bold text-[#4A151B] block">{op.student?.user?.name}</span>
                          <span className="font-mono text-[10px] text-[#786C5E]">{op.student?.registerNumber}</span>
                        </td>
                        <td className="p-2.5 text-[#5C4D3C]">
                          <span className="block font-medium">{op.student?.department?.code}</span>
                          <span className="text-[10px] text-[#8C7E6F]">{op.student?.hostel?.name?.split(' ')[0]}</span>
                        </td>
                        <td className="p-2.5">
                          <p className="font-semibold text-[#2D1810]">{op.destination}</p>
                          <p className="text-[10px] text-[#6B5E51] truncate max-w-xs">{op.reason}</p>
                        </td>
                        <td className="p-2.5 text-[#5C4D3C]">{op.departureDate} {op.departureTime}</td>
                        <td className="p-2.5 text-[#5C4D3C]">{op.returnDate} {op.returnTime}</td>
                        <td className="p-2.5"><StatusBadge status={op.status} /></td>
                        <td className="p-2.5 text-[10px] text-[#5C4D3C]">
                          {op.exitRecord ? <span className="text-emerald-700 block">✓ Exited</span> : '—'}
                          {op.returnRecord ? <span className="text-teal-700 block">✓ Returned</span> : ''}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

