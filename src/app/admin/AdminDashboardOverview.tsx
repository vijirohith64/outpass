'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users,
  GraduationCap,
  Building,
  ShieldCheck,
  FileCheck2,
  Activity,
  BarChart3,
  ScrollText,
  UserCog,
  Sun,
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
  LogOut,
  LogIn,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';

export default function AdminDashboardOverview({ initialStats }: { initialStats?: any }) {
  const [stats, setStats] = useState<any>(initialStats || null);
  const [loading, setLoading] = useState(!initialStats);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error('Failed to load admin stats', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !stats) {
    return (
      <div className="p-12 text-center">
        <RefreshCw className="w-8 h-8 text-[#C5A059] animate-spin mx-auto mb-3" />
        <p className="text-xs font-semibold text-[#6B5E51]">Computing real-time university metrics...</p>
      </div>
    );
  }

  const { students, faculty, outpasses, deptStats, hostelStats, categoryComparison, statusBreakdown, trendsLast7Days } = stats || {};

  const PIE_COLORS = ['#C5A059', '#4A151B'];
  const STATUS_COLORS = ['#D97706', '#059669', '#DC2626', '#2563EB', '#0D9488'];

  return (
    <div className="space-y-8">
      {/* 1. REAL-TIME OUTPASS METRIC CARDS */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-serif font-bold text-[#4A151B]">
              Real-Time Outpass Operations
            </h2>
            <p className="text-xs text-[#6B5E51]">
              Live gate, movement & approval statistics from production database
            </p>
          </div>
          <button
            onClick={fetchStats}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FAF6F0] hover:bg-[#F5EDDC] text-[#4A151B] border border-[#DEC48E] rounded-lg text-xs font-bold transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#C5A059] ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="bg-white p-4 rounded-xl border border-[#EBE0CD] shadow-sm">
            <span className="text-[10px] font-bold text-[#8C7E6F] uppercase block">Total Outpasses</span>
            <p className="text-2xl font-serif font-black text-[#4A151B] mt-1">{outpasses?.total || 0}</p>
            <span className="text-[10px] text-[#6B5E51] mt-0.5 block">All categories</span>
          </div>

          <div className="bg-amber-50/60 p-4 rounded-xl border border-amber-200 shadow-sm">
            <span className="text-[10px] font-bold text-amber-800 uppercase block flex items-center gap-1">
              <Sun className="w-3 h-3 text-amber-600" /> Day Passes
            </span>
            <p className="text-2xl font-serif font-black text-amber-900 mt-1">{outpasses?.dayPass || 0}</p>
            <span className="text-[10px] text-amber-700 mt-0.5 block">Same-day exits</span>
          </div>

          <div className="bg-[#FAF6F0] p-4 rounded-xl border border-[#EBDBB8] shadow-sm">
            <span className="text-[10px] font-bold text-[#4A151B] uppercase block flex items-center gap-1">
              <CalendarDays className="w-3 h-3 text-[#C5A059]" /> Regular Outpass
            </span>
            <p className="text-2xl font-serif font-black text-[#4A151B] mt-1">{outpasses?.regularOutpass || 0}</p>
            <span className="text-[10px] text-[#8C7E6F] mt-0.5 block">Overnight / leave</span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-amber-300 shadow-sm">
            <span className="text-[10px] font-bold text-amber-700 uppercase block flex items-center gap-1">
              <Clock className="w-3 h-3" /> In Approval Queue
            </span>
            <p className="text-2xl font-serif font-black text-amber-700 mt-1">{outpasses?.pending || 0}</p>
            <span className="text-[10px] text-[#8C7E6F] mt-0.5 block">Awaiting signoff</span>
          </div>

          <div className="bg-blue-50/70 p-4 rounded-xl border border-blue-200 shadow-sm">
            <span className="text-[10px] font-bold text-blue-800 uppercase block flex items-center gap-1">
              <LogOut className="w-3 h-3 text-blue-600" /> Outside Campus
            </span>
            <p className="text-2xl font-serif font-black text-blue-900 mt-1">{outpasses?.outside || 0}</p>
            <span className="text-[10px] text-blue-700 mt-0.5 block">Logged at main gate</span>
          </div>

          <div className="bg-rose-50/70 p-4 rounded-xl border border-rose-200 shadow-sm">
            <span className="text-[10px] font-bold text-rose-800 uppercase block flex items-center gap-1">
              <AlertTriangle className="w-3 h-3 text-rose-600" /> Overdue Returns
            </span>
            <p className="text-2xl font-serif font-black text-rose-800 mt-1">{outpasses?.overdue || 0}</p>
            <span className="text-[10px] text-rose-700 mt-0.5 block">Past return curfew</span>
          </div>
        </div>
      </div>

      {/* 2. RECHARTS VISUALIZATION SUITE */}
      {isMounted && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: Daily Requests Trend (Day Pass vs Regular Outpass) */}
          <div className="bg-white p-5 rounded-2xl border border-[#EBE0CD] shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-serif font-bold text-[#4A151B]">
                  Daily Outpass Activity (Past 7 Days)
                </h3>
                <p className="text-[11px] text-[#6B5E51]">
                  Comparison of Day Passes vs Regular Outpass requests
                </p>
              </div>
              <span className="px-2.5 py-1 bg-[#FAF6F0] text-[#4A151B] border border-[#DEC48E] text-[10px] font-bold rounded-lg">
                Trends
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendsLast7Days || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRegular" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4A151B" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#4A151B" stopOpacity={0.1}/>
                    </linearGradient>
                    <linearGradient id="colorDay" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C5A059" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#C5A059" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="#8C7E6F" />
                  <YAxis tick={{ fontSize: 10 }} stroke="#8C7E6F" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#FAF8F5', borderColor: '#DEC48E', fontSize: '11px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Area type="monotone" dataKey="regularPass" name="Regular Outpass" stroke="#4A151B" fillOpacity={1} fill="url(#colorRegular)" />
                  <Area type="monotone" dataKey="dayPass" name="Day Pass" stroke="#C5A059" fillOpacity={1} fill="url(#colorDay)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Category Ratio & Status Distribution */}
          <div className="bg-white p-5 rounded-2xl border border-[#EBE0CD] shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="text-sm font-serif font-bold text-[#4A151B]">
                  Category Share & Status Breakdown
                </h3>
                <p className="text-[11px] text-[#6B5E51]">
                  Distribution across categories and current clearance states
                </p>
              </div>
              <span className="px-2.5 py-1 bg-amber-50 text-amber-900 border border-amber-200 text-[10px] font-bold rounded-lg">
                Distribution
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 h-64">
              {/* Category Pie */}
              <div className="h-full flex flex-col items-center justify-center">
                <span className="text-[10px] font-bold text-[#8C7E6F] uppercase mb-1">Pass Category</span>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie
                      data={categoryComparison || []}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={65}
                      paddingAngle={4}
                      dataKey="count"
                    >
                      {(categoryComparison || []).map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#FAF8F5', borderColor: '#DEC48E', fontSize: '11px' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex items-center gap-3 text-[10px] font-semibold text-[#4A151B]">
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#C5A059]" /> Day Pass ({outpasses?.dayPass || 0})
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#4A151B]" /> Regular ({outpasses?.regularOutpass || 0})
                  </span>
                </div>
              </div>

              {/* Status Bar */}
              <div className="h-full flex flex-col items-center justify-center">
                <span className="text-[10px] font-bold text-[#8C7E6F] uppercase mb-1">State Breakdown</span>
                <ResponsiveContainer width="100%" height={170}>
                  <BarChart data={statusBreakdown || []} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <XAxis dataKey="name" tick={{ fontSize: 9 }} stroke="#8C7E6F" />
                    <YAxis tick={{ fontSize: 9 }} stroke="#8C7E6F" />
                    <Tooltip contentStyle={{ backgroundColor: '#FAF8F5', borderColor: '#DEC48E', fontSize: '11px' }} />
                    <Bar dataKey="count" name="Count" radius={[4, 4, 0, 0]}>
                      {(statusBreakdown || []).map((entry: any, idx: number) => (
                        <Cell key={`status-${idx}`} fill={STATUS_COLORS[idx % STATUS_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Chart 3: Department-wise Outpass Volume */}
          <div className="bg-white p-5 rounded-2xl border border-[#EBE0CD] shadow-sm lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-serif font-bold text-[#4A151B]">
                  Department-Wise Outpass Requests & Enrolled Students
                </h3>
                <p className="text-[11px] text-[#6B5E51]">
                  Tracking movement volume vs registered student base across academic schools
                </p>
              </div>
              <Link
                href="/admin/departments"
                className="text-xs font-bold text-[#C5A059] hover:underline"
              >
                Manage Departments →
              </Link>
            </div>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptStats || []} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <XAxis dataKey="code" tick={{ fontSize: 10 }} stroke="#8C7E6F" />
                  <YAxis tick={{ fontSize: 10 }} stroke="#8C7E6F" />
                  <Tooltip contentStyle={{ backgroundColor: '#FAF8F5', borderColor: '#DEC48E', fontSize: '11px' }} />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="studentCount" name="Registered Students" fill="#C5A059" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="outpassCount" name="Outpass Requests" fill="#4A151B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* 3. UNIVERSITY STAKEHOLDER POPULATION BREAKDOWN */}
      <div>
        <h2 className="text-base font-serif font-bold text-[#4A151B] mb-4">
          University Stakeholder Census
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Students Card */}
          <div className="bg-white p-5 rounded-2xl border border-[#EBE0CD] shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[#F5EFE4] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-[#FAF6F0] rounded-xl text-[#4A151B] border border-[#DEC48E]">
                  <GraduationCap className="w-5 h-5 text-[#C5A059]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#4A151B]">Student Population</h3>
                  <span className="text-[11px] text-[#6B5E51]">Hostellers & Day Scholars</span>
                </div>
              </div>
              <Link
                href="/admin/students"
                className="text-xs font-bold text-[#C5A059] hover:underline flex items-center gap-1"
              >
                Directory <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD]">
                <span className="text-[10px] font-bold text-[#8C7E6F] uppercase block">Total Enrolled</span>
                <p className="text-xl font-bold text-[#4A151B] mt-0.5">{students?.total || 0}</p>
              </div>
              <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-200">
                <span className="text-[10px] font-bold text-emerald-800 uppercase block">Active</span>
                <p className="text-xl font-bold text-emerald-800 mt-0.5">{students?.active || 0}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] font-bold text-slate-600 uppercase block">Inactive</span>
                <p className="text-xl font-bold text-slate-700 mt-0.5">{students?.inactive || 0}</p>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between text-xs">
              <Link
                href="/admin/students"
                className="px-3 py-1.5 bg-[#4A151B] text-white rounded-lg font-bold hover:bg-[#360E13] transition"
              >
                + Add / Import Students
              </Link>
              <span className="text-[11px] text-[#786C5E]">CSV Import & Excel Export Supported</span>
            </div>
          </div>

          {/* Faculty & Staff Card */}
          <div className="bg-white p-5 rounded-2xl border border-[#EBE0CD] shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[#F5EFE4] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-[#FAF6F0] rounded-xl text-[#4A151B] border border-[#DEC48E]">
                  <Users className="w-5 h-5 text-[#C5A059]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#4A151B]">Faculty & Security Personnel</h3>
                  <span className="text-[11px] text-[#6B5E51]">Academic & Hostel Authorities</span>
                </div>
              </div>
              <Link
                href="/admin/faculty"
                className="text-xs font-bold text-[#C5A059] hover:underline flex items-center gap-1"
              >
                Faculty Staff <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-5 gap-2 text-center text-xs">
              <div className="p-2.5 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD]">
                <span className="text-[9px] font-bold text-[#8C7E6F] uppercase block">Mentors</span>
                <p className="text-lg font-bold text-[#4A151B] mt-0.5">{faculty?.mentors || 0}</p>
              </div>
              <div className="p-2.5 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD]">
                <span className="text-[9px] font-bold text-[#8C7E6F] uppercase block">HODs</span>
                <p className="text-lg font-bold text-[#4A151B] mt-0.5">{faculty?.hods || 0}</p>
              </div>
              <div className="p-2.5 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD]">
                <span className="text-[9px] font-bold text-[#8C7E6F] uppercase block">ADs</span>
                <p className="text-lg font-bold text-[#4A151B] mt-0.5">{faculty?.ads || 0}</p>
              </div>
              <div className="p-2.5 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD]">
                <span className="text-[9px] font-bold text-[#8C7E6F] uppercase block">Wardens</span>
                <p className="text-lg font-bold text-[#4A151B] mt-0.5">{faculty?.wardens || 0}</p>
              </div>
              <div className="p-2.5 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD]">
                <span className="text-[9px] font-bold text-[#8C7E6F] uppercase block">Security</span>
                <p className="text-lg font-bold text-[#4A151B] mt-0.5">{faculty?.watchmen || 0}</p>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between text-xs">
              <Link
                href="/admin/users"
                className="px-3 py-1.5 bg-[#FAF6F0] text-[#4A151B] border border-[#DEC48E] rounded-lg font-bold hover:bg-[#F5EDDC] transition"
              >
                Manage Staff Credentials
              </Link>
              <Link
                href="/admin/faculty"
                className="text-xs font-bold text-[#4A151B] hover:text-[#C5A059]"
              >
                Reassign Mentees →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 4. QUICK ACCESS TO NEW ADMIN MODULES */}
      <div className="p-6 bg-gradient-to-r from-[#4A151B] to-[#2B090E] rounded-2xl text-white shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold text-[#D4AF37] uppercase tracking-widest block">
              Administrative Control Suite
            </span>
            <h3 className="text-lg font-serif font-bold mt-1">
              Super Admin Quick Commands & Emergency Overrides
            </h3>
            <p className="text-xs text-[#FAF6F0]/80 mt-1 max-w-xl">
              Access the administrative override system to approve on behalf, correct requests, track live student movement, and audit all university operations.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <Link
              href="/admin/outpasses"
              className="px-4 py-2.5 bg-[#D4AF37] hover:bg-[#C5A059] text-[#4A151B] rounded-xl text-xs font-bold shadow transition flex items-center gap-1.5"
            >
              <FileCheck2 className="w-4 h-4" />
              Outpass Overrides
            </Link>
            <Link
              href="/admin/live-movement"
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
            >
              <Activity className="w-4 h-4 text-emerald-400" />
              Live Campus Movement
            </Link>
            <Link
              href="/admin/audit-logs"
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
            >
              <ScrollText className="w-4 h-4 text-[#D4AF37]" />
              Audit Logs
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

