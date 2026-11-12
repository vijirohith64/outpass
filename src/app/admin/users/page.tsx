'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Users,
  UserCheck,
  UserX,
  UserPlus,
  FileSpreadsheet,
  GitFork,
  Shield,
  KeyRound,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  X,
  ArrowLeft,
  Building,
  Clock,
  Calendar,
  Phone,
  Mail,
  Lock,
  RefreshCw,
  Copy,
  Edit3,
  Trash2,
  Eye,
  AlertTriangle,
  GraduationCap,
  Briefcase,
  DoorOpen,
  Award,
  Check,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';

interface UserItem {
  id: string;
  username: string;
  email: string | null;
  name: string;
  role: string;
  mobile: string | null;
  designation: string | null;
  staffId: string | null;
  isFirstLogin: boolean;
  isActive: boolean;
  departmentId: string | null;
  hostelId: string | null;
  gateName: string | null;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
  department?: { id: string; name: string; code: string } | null;
  hostel?: { id: string; name: string; gender: string } | null;
  studentProfile?: {
    id: string;
    registerNumber: string;
    year: string;
    section: string;
    roomNumber: string;
    block: string | null;
    studentMobile: string;
    parentMobile: string;
    department?: { id: string; name: string; code: string } | null;
    course?: { id: string; name: string; code: string } | null;
    hostel?: { id: string; name: string } | null;
    mentor?: { id: string; name: string; username: string } | null;
    hod?: { id: string; name: string; username: string } | null;
    dean?: { id: string; name: string; username: string } | null;
    _count?: { outpassRequests: number };
  } | null;
  _count?: {
    mentorStudents: number;
    hodStudents: number;
    deanStudents: number;
    approvals: number;
    exitRecords: number;
    returnRecords: number;
  };
}

const ROLE_TABS = [
  { key: 'ALL', label: 'All Accounts', icon: Users },
  { key: 'STUDENT', label: 'Students', icon: GraduationCap },
  { key: 'MENTOR', label: 'Mentors', icon: Briefcase },
  { key: 'HOD', label: 'HODs', icon: Building },
  { key: 'DEAN', label: 'Deans / AD', icon: Award },
  { key: 'WARDEN', label: 'Wardens', icon: Building },
  { key: 'WATCHMAN', label: 'Watchmen', icon: DoorOpen },
  { key: 'SUPER_ADMIN', label: 'Super Admins', icon: Shield },
];

export default function AdminUsersPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [roleCounts, setRoleCounts] = useState<Record<string, number>>({});
  const [departments, setDepartments] = useState<any[]>([]);
  const [hostels, setHostels] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<{ mentors: any[]; hods: any[]; deans: any[] }>({
    mentors: [],
    hods: [],
    deans: [],
  });
  const [loading, setLoading] = useState(true);

  // Filters
  const [activeRoleTab, setActiveRoleTab] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  // Modals
  const [viewingUser, setViewingUser] = useState<UserItem | null>(null);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);
  const [editFormData, setEditFormData] = useState<any>({});
  const [isEditSubmitting, setIsEditSubmitting] = useState(false);

  // Password reset feedback modal
  const [resetModalData, setResetModalData] = useState<{
    userName: string;
    username: string;
    temporaryPassword: string;
  } | null>(null);
  const [copiedPassword, setCopiedPassword] = useState(false);

  // Quick Add Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addForm, setAddForm] = useState({
    role: 'MENTOR',
    username: '',
    name: '',
    email: '',
    mobile: '',
    designation: '',
    staffId: '',
    departmentId: '',
    hostelId: '',
    gateName: 'Main Gate 1',
    initialPassword: '',
  });
  const [isAddSubmitting, setIsAddSubmitting] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [uRes, dRes, hRes, staffRes] = await Promise.all([
        fetch('/api/auth/me'),
        fetch('/api/admin/departments'),
        fetch('/api/admin/hostels'),
        fetch('/api/admin/mapping'),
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

      if (staffRes.ok) {
        const sData = await staffRes.json();
        setStaffList({
          mentors: sData.mentors || [],
          hods: sData.hods || [],
          deans: sData.deans || [],
        });
      }

      await loadUsers('ALL');
    } catch (err) {
      console.error('Error fetching initial data:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async (role = activeRoleTab) => {
    try {
      const params = new URLSearchParams();
      if (role && role !== 'ALL') params.append('role', role);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (searchTerm.trim()) params.append('search', searchTerm.trim());

      const res = await fetch(`/api/admin/users?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
        if (data.roleCounts) {
          setRoleCounts(data.roleCounts);
        }
      }
    } catch (e) {
      console.error('Failed to load users:', e);
    }
  };

  const handleRoleTabChange = (roleKey: string) => {
    setActiveRoleTab(roleKey);
    loadUsers(roleKey);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadUsers(activeRoleTab);
  };

  // Reset Password Action
  const handleResetPassword = async (targetUser: UserItem) => {
    const confirmReset = window.confirm(
      `Generate a new temporary password for ${targetUser.name} (${targetUser.username})?\n\nThey will be required to create a new password on their next login.`
    );
    if (!confirmReset) return;

    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetUserId: targetUser.id,
          action: 'RESET_PASSWORD',
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setResetModalData({
          userName: targetUser.name,
          username: targetUser.username,
          temporaryPassword: data.temporaryPassword,
        });
        setCopiedPassword(false);
        loadUsers();
      } else {
        alert(data.error || 'Failed to reset password');
      }
    } catch (e) {
      alert('Network error while resetting password');
    }
  };

  // Toggle Status Action
  const handleToggleStatus = async (targetUser: UserItem) => {
    const nextStatus = !targetUser.isActive;
    const actionLabel = nextStatus ? 'activate' : 'deactivate';
    const confirmChange = window.confirm(
      `Are you sure you want to ${actionLabel} account for ${targetUser.name} (${targetUser.username})?`
    );
    if (!confirmChange) return;

    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetUserId: targetUser.id,
          action: 'TOGGLE_STATUS',
          isActive: nextStatus,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === targetUser.id ? { ...u, isActive: nextStatus } : u))
        );
      } else {
        alert(data.error || 'Failed to toggle status');
      }
    } catch (e) {
      alert('Error updating status');
    }
  };

  // Delete Action
  const handleDeleteUser = async (targetUser: UserItem) => {
    const confirmDelete = window.confirm(
      `CAUTION: Are you sure you want to delete or archive account for ${targetUser.name} (${targetUser.username})?\n\nIf this account has historical outpasses or approvals, it will be safely soft-deleted to protect institutional records.`
    );
    if (!confirmDelete) return;

    try {
      const res = await fetch(`/api/admin/users?id=${targetUser.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message || 'Account successfully processed.');
        loadUsers();
      } else {
        alert(data.error || 'Failed to delete account');
      }
    } catch (e) {
      alert('Error deleting account');
    }
  };

  // Edit User Trigger
  const handleOpenEdit = (user: UserItem) => {
    setEditingUser(user);
    setEditFormData({
      name: user.name,
      email: user.email || '',
      mobile: user.mobile || user.studentProfile?.studentMobile || '',
      designation: user.designation || '',
      staffId: user.staffId || user.username,
      departmentId: user.departmentId || user.studentProfile?.department?.id || '',
      hostelId: user.hostelId || user.studentProfile?.hostel?.id || '',
      gateName: user.gateName || 'Main Gate 1',
      // Student specifics
      year: user.studentProfile?.year || 'I Year',
      section: user.studentProfile?.section || 'A',
      roomNumber: user.studentProfile?.roomNumber || '',
      block: user.studentProfile?.block || '',
      parentMobile: user.studentProfile?.parentMobile || '',
      mentorId: user.studentProfile?.mentor?.id || '',
      hodId: user.studentProfile?.hod?.id || '',
      deanId: user.studentProfile?.dean?.id || '',
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    try {
      setIsEditSubmitting(true);
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetUserId: editingUser.id,
          action: 'EDIT_USER',
          editData: editFormData,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        alert(data.message || 'Account updated successfully');
        setEditingUser(null);
        loadUsers();
      } else {
        alert(data.error || 'Failed to update account');
      }
    } catch (e) {
      alert('Error saving updates');
    } finally {
      setIsEditSubmitting(false);
    }
  };

  // Add Account Submit
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsAddSubmitting(true);
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(addForm),
      });

      const data = await res.json();
      if (res.ok) {
        setIsAddModalOpen(false);
        setResetModalData({
          userName: data.user.name,
          username: data.user.username,
          temporaryPassword: data.temporaryPassword,
        });
        setAddForm({
          role: 'MENTOR',
          username: '',
          name: '',
          email: '',
          mobile: '',
          designation: '',
          staffId: '',
          departmentId: '',
          hostelId: '',
          gateName: 'Main Gate 1',
          initialPassword: '',
        });
        loadUsers();
      } else {
        alert(data.error || 'Failed to create account');
      }
    } catch (e) {
      alert('Error creating account');
    } finally {
      setIsAddSubmitting(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPassword(true);
    setTimeout(() => setCopiedPassword(false), 2000);
  };

  const formatDateTime = (isoString: string | null) => {
    if (!isoString) return 'Never logged in';
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (e) {
      return isoString;
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
      <Navbar user={currentUser} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar user={currentUser} />

        <main className="flex-1 p-4 sm:p-8 space-y-6 overflow-y-auto">
          {/* Header & Quick Navigation */}
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A151B] hover:text-[#C5A059] transition mb-2"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Super Admin Dashboard
              </Link>
              <h1 className="text-xl sm:text-2xl font-serif font-black text-[#4A151B] tracking-tight flex items-center gap-2">
                <Users className="w-6 h-6 text-[#C5A059]" />
                User Account Management
              </h1>
              <p className="text-xs text-[#6B5E51] mt-1">
                Centralized control panel to oversee, edit, reset passwords, activate, deactivate, and audit all institutional roles.
              </p>
            </div>

            {/* Quick action buttons */}
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/admin/bulk-import"
                className="px-4 py-2 bg-white hover:bg-[#FAF6F0] border-2 border-[#C5A059] text-[#4A151B] rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-1.5"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
                Bulk Student Import
              </Link>

              <Link
                href="/admin/staff-create"
                className="px-4 py-2 bg-white hover:bg-[#FAF6F0] border-2 border-[#C5A059] text-[#4A151B] rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-1.5"
              >
                <UserPlus className="w-4 h-4 text-[#C5A059]" />
                Staff Creation
              </Link>

              <Link
                href="/admin/mapping"
                className="px-4 py-2 bg-white hover:bg-[#FAF6F0] border-2 border-[#C5A059] text-[#4A151B] rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-1.5"
              >
                <GitFork className="w-4 h-4 text-purple-700" />
                Authority Mapping
              </Link>

              <button
                onClick={() => setIsAddModalOpen(true)}
                className="px-4 py-2 bg-[#4A151B] hover:bg-[#360E13] text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-1.5"
              >
                <UserPlus className="w-4 h-4 text-[#D4AF37]" />
                Add Single Account
              </button>
            </div>
          </div>

          {/* Institutional Role Tabs (7 Roles + All) */}
          <div className="bg-white rounded-2xl border border-[#EBE0CD] p-2 shadow-sm">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              {ROLE_TABS.map((tab) => {
                const Icon = tab.icon;
                const count = roleCounts[tab.key] ?? 0;
                const isActive = activeRoleTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => handleRoleTabChange(tab.key)}
                    className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                      isActive
                        ? 'bg-[#4A151B] text-white shadow-md'
                        : 'bg-transparent text-[#6B5E51] hover:bg-[#FAF6F0] hover:text-[#4A151B]'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#D4AF37]' : 'text-[#8C7E6F]'}`} />
                    <span>{tab.label}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                        isActive ? 'bg-[#5C1D24] text-[#D4AF37]' : 'bg-[#FAF6F0] text-[#786C5E]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search, Filter & Summary Bar */}
          <div className="bg-white rounded-2xl border border-[#EBE0CD] p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Search input */}
              <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-96">
                <input
                  type="text"
                  placeholder="Search by name, ID / Reg No, email, mobile..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-24 py-2 text-xs border border-[#DEC48E] rounded-xl focus:ring-2 focus:ring-[#C5A059] bg-[#FAF8F5]/50"
                />
                <Search className="w-4 h-4 text-[#A89885] absolute left-3 top-2.5" />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1 px-3 py-1 bg-[#4A151B] text-white text-[11px] font-bold rounded-lg hover:bg-[#360E13] transition"
                >
                  Search
                </button>
              </form>

              {/* Status filter dropdown */}
              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                <div className="flex items-center gap-1.5 text-xs text-[#6B5E51]">
                  <Filter className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span className="font-bold">Status:</span>
                </div>
                <div className="flex items-center bg-[#FAF6F0] p-1 rounded-xl border border-[#DEC48E]">
                  {(['all', 'active', 'inactive'] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        setStatusFilter(s);
                        setTimeout(() => loadUsers(), 0);
                      }}
                      className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition ${
                        statusFilter === s
                          ? 'bg-[#4A151B] text-white shadow-sm'
                          : 'text-[#6B5E51] hover:text-[#4A151B]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => loadUsers()}
                  className="p-2 border border-[#DEC48E] rounded-xl text-[#4A151B] hover:bg-[#FAF6F0] transition"
                  title="Refresh list"
                >
                  <RefreshCw className="w-4 h-4 text-[#8C7E6F]" />
                </button>
              </div>
            </div>

            {/* Results count banner */}
            <div className="flex items-center justify-between text-xs text-[#786C5E] pt-2 border-t border-[#F5EFE4]">
              <span>
                Showing <strong className="text-[#4A151B]">{users.length}</strong> accounts in{' '}
                <span className="font-semibold text-[#4A151B]">
                  {ROLE_TABS.find((t) => t.key === activeRoleTab)?.label}
                </span>
              </span>
              <span className="text-[11px] italic">
                Only Super Admin is authorized to provision and administer accounts.
              </span>
            </div>
          </div>

          {/* Accounts Table */}
          <div className="bg-white rounded-2xl border border-[#EBE0CD] overflow-hidden shadow-sm">
            {loading ? (
              <div className="p-12 text-center text-xs text-[#786C5E]">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#C5A059] mb-2" />
                Loading university accounts...
              </div>
            ) : users.length === 0 ? (
              <div className="p-12 text-center">
                <Users className="w-10 h-10 text-[#DEC48E] mx-auto mb-2" />
                <h3 className="text-sm font-bold text-[#4A151B]">No accounts found</h3>
                <p className="text-xs text-[#786C5E] mt-1">
                  Try adjusting your search keywords or role filters.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF8F5] text-[#8C7E6F] uppercase text-[10px] font-bold border-b border-[#EBE0CD]">
                    <tr>
                      <th className="p-3.5">User Identity & ID</th>
                      <th className="p-3.5">Role</th>
                      <th className="p-3.5">Affiliation / Gate</th>
                      <th className="p-3.5">Contact Details</th>
                      <th className="p-3.5">Security / Last Login</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5EFE4]">
                    {users.map((u) => {
                      const isStudent = u.role === 'STUDENT';
                      return (
                        <tr key={u.id} className="hover:bg-[#FAF8F5]/80 transition">
                          {/* User Identity */}
                          <td className="p-3.5">
                            <div className="font-bold text-[#4A151B] flex items-center gap-1.5">
                              {u.name}
                            </div>
                            <div className="text-[11px] font-mono text-[#786C5E] flex items-center gap-2 mt-0.5">
                              <span>ID: {u.username}</span>
                              {u.staffId && u.staffId !== u.username && (
                                <span className="bg-[#FAF6F0] px-1.5 py-0.2 rounded border border-[#DEC48E] text-[10px]">
                                  Staff: {u.staffId}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Role */}
                          <td className="p-3.5">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1 ${
                                u.role === 'SUPER_ADMIN'
                                  ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                  : u.role === 'STUDENT'
                                  ? 'bg-blue-50 text-blue-800 border border-blue-200'
                                  : u.role === 'WARDEN'
                                  ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                  : u.role === 'WATCHMAN'
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                  : 'bg-[#FAF6F0] text-[#4A151B] border border-[#DEC48E]'
                              }`}
                            >
                              {u.role.replace(/_/g, ' ')}
                            </span>
                          </td>

                          {/* Affiliation / Department / Hostel / Gate */}
                          <td className="p-3.5 text-[#5C4D3C]">
                            {isStudent ? (
                              <div>
                                <span className="font-semibold block text-[#4A151B]">
                                  {u.studentProfile?.department?.code || '—'} &bull;{' '}
                                  {u.studentProfile?.year} ({u.studentProfile?.section})
                                </span>
                                <span className="text-[10px] text-[#8C7E6F] block">
                                  {u.studentProfile?.hostel?.name || '—'} &bull; Rm{' '}
                                  {u.studentProfile?.roomNumber || '—'}
                                </span>
                              </div>
                            ) : (
                              <div>
                                <span className="font-semibold block text-[#4A151B]">
                                  {u.designation || 'Staff'}
                                </span>
                                {u.department && (
                                  <span className="text-[10px] text-[#8C7E6F] block">
                                    Dept: {u.department.name} ({u.department.code})
                                  </span>
                                )}
                                {u.hostel && (
                                  <span className="text-[10px] text-[#8C7E6F] block">
                                    Hostel: {u.hostel.name}
                                  </span>
                                )}
                                {u.gateName && (
                                  <span className="text-[10px] text-emerald-800 font-bold block">
                                    Gate: {u.gateName}
                                  </span>
                                )}
                              </div>
                            )}
                          </td>

                          {/* Contact */}
                          <td className="p-3.5 text-[11px] text-[#5C4D3C]">
                            <div className="flex items-center gap-1">
                              <Mail className="w-3 h-3 text-[#A89885]" />
                              <span>{u.email || '—'}</span>
                            </div>
                            <div className="flex items-center gap-1 text-[#8C7E6F] mt-0.5">
                              <Phone className="w-3 h-3 text-[#A89885]" />
                              <span>{u.mobile || u.studentProfile?.studentMobile || '—'}</span>
                            </div>
                          </td>

                          {/* Security & Last Login */}
                          <td className="p-3.5 text-[11px]">
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-[#A89885]" />
                              <span className="text-[#5C4D3C]">
                                {u.lastLoginAt ? formatDateTime(u.lastLoginAt) : 'Never logged in'}
                              </span>
                            </div>
                            <div className="mt-1">
                              {u.isFirstLogin ? (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded text-[9px] font-bold">
                                  <KeyRound className="w-2.5 h-2.5" /> First Login Pending
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded text-[9px] font-bold">
                                  <Check className="w-2.5 h-2.5" /> Password Configured
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Active / Inactive Status Toggle */}
                          <td className="p-3.5">
                            <button
                              onClick={() => handleToggleStatus(u)}
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition inline-flex items-center gap-1 ${
                                u.isActive
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                                  : 'bg-rose-50 border-rose-300 text-rose-800 hover:bg-rose-100'
                              }`}
                              title="Click to toggle status"
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  u.isActive ? 'bg-emerald-600' : 'bg-rose-600'
                                }`}
                              />
                              {u.isActive ? 'Active' : 'Deactivated'}
                            </button>
                          </td>

                          {/* Actions */}
                          <td className="p-3.5 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* View Details */}
                              <button
                                onClick={() => setViewingUser(u)}
                                className="p-1.5 rounded-lg border border-[#DEC48E] text-[#4A151B] hover:bg-[#FAF6F0] transition"
                                title="View Account Details"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>

                              {/* Edit Account */}
                              <button
                                onClick={() => handleOpenEdit(u)}
                                className="p-1.5 rounded-lg border border-[#DEC48E] text-[#4A151B] hover:bg-[#FAF6F0] transition"
                                title="Edit Account Details"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>

                              {/* Reset Password */}
                              <button
                                onClick={() => handleResetPassword(u)}
                                className="p-1.5 rounded-lg border border-[#DEC48E] text-[#4A151B] hover:bg-[#FAF6F0] transition"
                                title="Reset Password"
                              >
                                <KeyRound className="w-3.5 h-3.5 text-amber-700" />
                              </button>

                              {/* Delete Account */}
                              <button
                                onClick={() => handleDeleteUser(u)}
                                className="p-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 transition"
                                title="Delete or Archive Account"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* 1. VIEW USER MODAL */}
          {viewingUser && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
              <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border-4 border-[#C5A059] overflow-hidden flex flex-col max-h-[92vh]">
                <div className="bg-[#4A151B] text-white px-6 py-4 flex items-center justify-between border-b-2 border-[#C5A059]">
                  <div className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-[#D4AF37]" />
                    <h3 className="text-base font-serif font-bold text-white">
                      Official Institutional Profile
                    </h3>
                  </div>
                  <button
                    onClick={() => setViewingUser(null)}
                    className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-[#5C1D24] transition"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-6 overflow-y-auto space-y-4 text-xs">
                  {/* Identification Card */}
                  <div className="bg-[#FAF8F5] p-4 rounded-xl border border-[#DEC48E] flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#C5A059] block">
                        DHANALAKSHMI SRINIVASAN UNIVERSITY
                      </span>
                      <h4 className="text-base font-serif font-black text-[#4A151B]">
                        {viewingUser.name}
                      </h4>
                      <p className="font-mono text-xs text-[#786C5E] mt-0.5">
                        Login ID / Reg: {viewingUser.username}
                      </p>
                    </div>
                    <span className="px-3 py-1 bg-[#4A151B] text-[#D4AF37] font-bold text-[10px] rounded-full uppercase">
                      {viewingUser.role.replace(/_/g, ' ')}
                    </span>
                  </div>

                  {/* Core Details Grid */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD]">
                      <span className="text-[10px] text-[#8C7E6F] font-bold uppercase block">
                        Account Status
                      </span>
                      <span
                        className={`font-bold mt-1 inline-block ${
                          viewingUser.isActive ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {viewingUser.isActive ? 'Active (Permitted)' : 'Deactivated (Suspended)'}
                      </span>
                    </div>

                    <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD]">
                      <span className="text-[10px] text-[#8C7E6F] font-bold uppercase block">
                        First-Login Status
                      </span>
                      <span className="font-bold text-[#4A151B] mt-1 inline-block">
                        {viewingUser.isFirstLogin ? 'Temporary Password Set' : 'Custom Password Active'}
                      </span>
                    </div>
                  </div>

                  {/* Student Details */}
                  {viewingUser.role === 'STUDENT' && viewingUser.studentProfile && (
                    <div className="space-y-3 pt-2 border-t border-[#EBE0CD]">
                      <h5 className="font-bold text-[#4A151B] uppercase text-[11px]">
                        Academic & Residential Assignments
                      </h5>
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div>
                          <span className="text-[#8C7E6F] block">Department:</span>
                          <span className="font-semibold text-[#4A151B]">
                            {viewingUser.studentProfile.department?.name} (
                            {viewingUser.studentProfile.department?.code})
                          </span>
                        </div>
                        <div>
                          <span className="text-[#8C7E6F] block">Year & Section:</span>
                          <span className="font-semibold text-[#4A151B]">
                            {viewingUser.studentProfile.year} - Section{' '}
                            {viewingUser.studentProfile.section}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#8C7E6F] block">Hostel & Room:</span>
                          <span className="font-semibold text-[#4A151B]">
                            {viewingUser.studentProfile.hostel?.name} &bull; Room{' '}
                            {viewingUser.studentProfile.roomNumber}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#8C7E6F] block">Total Outpasses:</span>
                          <span className="font-bold text-[#C5A059]">
                            {viewingUser.studentProfile._count?.outpassRequests ?? 0} Requests
                          </span>
                        </div>
                      </div>

                      <div className="bg-[#FAF6F0] p-3 rounded-xl border border-[#DEC48E] space-y-1.5">
                        <span className="text-[10px] font-bold uppercase text-[#4A151B] block">
                          Assigned Authorities
                        </span>
                        <div className="grid grid-cols-3 gap-2 text-[11px]">
                          <div>
                            <span className="text-[#8C7E6F] text-[10px] block">Mentor:</span>
                            <span className="font-bold text-[#4A151B]">
                              {viewingUser.studentProfile.mentor?.name || 'Unassigned'}
                            </span>
                          </div>
                          <div>
                            <span className="text-[#8C7E6F] text-[10px] block">HOD:</span>
                            <span className="font-bold text-[#4A151B]">
                              {viewingUser.studentProfile.hod?.name || 'Unassigned'}
                            </span>
                          </div>
                          <div>
                            <span className="text-[#8C7E6F] text-[10px] block">Dean / AD:</span>
                            <span className="font-bold text-[#4A151B]">
                              {viewingUser.studentProfile.dean?.name || 'Assigned'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Staff Details */}
                  {viewingUser.role !== 'STUDENT' && (
                    <div className="space-y-3 pt-2 border-t border-[#EBE0CD]">
                      <h5 className="font-bold text-[#4A151B] uppercase text-[11px]">
                        Institutional Authority Scope
                      </h5>
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div>
                          <span className="text-[#8C7E6F] block">Designation:</span>
                          <span className="font-semibold text-[#4A151B]">
                            {viewingUser.designation || 'Faculty / Staff'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#8C7E6F] block">Department / Hostel / Gate:</span>
                          <span className="font-semibold text-[#4A151B]">
                            {viewingUser.department?.name ||
                              viewingUser.hostel?.name ||
                              viewingUser.gateName ||
                              'General University Scope'}
                          </span>
                        </div>
                        {viewingUser._count?.mentorStudents !== undefined && (
                          <div>
                            <span className="text-[#8C7E6F] block">Assigned Mentees:</span>
                            <span className="font-bold text-[#C5A059]">
                              {viewingUser._count.mentorStudents} Students
                            </span>
                          </div>
                        )}
                        {viewingUser._count?.approvals !== undefined && (
                          <div>
                            <span className="text-[#8C7E6F] block">Outpass Approvals:</span>
                            <span className="font-bold text-emerald-700">
                              {viewingUser._count.approvals} Processed
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Timestamps */}
                  <div className="pt-3 border-t border-[#EBE0CD] grid grid-cols-2 gap-3 text-[11px] text-[#786C5E]">
                    <div>
                      <span className="block text-[#8C7E6F]">Account Created:</span>
                      <span>{formatDateTime(viewingUser.createdAt)}</span>
                    </div>
                    <div>
                      <span className="block text-[#8C7E6F]">Last Logged In:</span>
                      <span className="font-semibold text-[#4A151B]">
                        {formatDateTime(viewingUser.lastLoginAt)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-[#FAF8F5] px-6 py-3 border-t border-[#EBE0CD] flex justify-end">
                  <button
                    onClick={() => setViewingUser(null)}
                    className="px-5 py-2 bg-[#4A151B] text-white rounded-xl text-xs font-bold"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 2. EDIT USER MODAL */}
          {editingUser && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
              <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border-4 border-[#C5A059] overflow-hidden flex flex-col max-h-[92vh]">
                <div className="bg-[#4A151B] text-white px-6 py-4 flex items-center justify-between border-b-2 border-[#C5A059]">
                  <div className="flex items-center gap-2">
                    <Edit3 className="w-5 h-5 text-[#D4AF37]" />
                    <h3 className="text-base font-serif font-bold text-white">
                      Edit Account Details & Assignments
                    </h3>
                  </div>
                  <button
                    onClick={() => setEditingUser(null)}
                    className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-[#5C1D24] transition"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveEdit} className="p-6 overflow-y-auto space-y-4 text-xs">
                  <div className="bg-[#FAF6F0] p-3 rounded-xl border border-[#DEC48E] flex justify-between items-center">
                    <div>
                      <span className="font-bold text-[#4A151B] block">{editingUser.name}</span>
                      <span className="font-mono text-[#786C5E] text-[11px]">
                        ID: {editingUser.username} &bull; Role: {editingUser.role}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="font-bold text-[#4A151B] block mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={editFormData.name || ''}
                      onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-[#4A151B] block mb-1">Email</label>
                      <input
                        type="email"
                        value={editFormData.email || ''}
                        onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-[#4A151B] block mb-1">Mobile</label>
                      <input
                        type="tel"
                        value={editFormData.mobile || ''}
                        onChange={(e) => setEditFormData({ ...editFormData, mobile: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl"
                      />
                    </div>
                  </div>

                  {editingUser.role !== 'STUDENT' && (
                    <>
                      <div>
                        <label className="font-bold text-[#4A151B] block mb-1">Designation</label>
                        <input
                          type="text"
                          value={editFormData.designation || ''}
                          onChange={(e) =>
                            setEditFormData({ ...editFormData, designation: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl"
                        />
                      </div>

                      {(editingUser.role === 'MENTOR' || editingUser.role === 'HOD') && (
                        <div>
                          <label className="font-bold text-[#4A151B] block mb-1">
                            Department
                          </label>
                          <select
                            value={editFormData.departmentId || ''}
                            onChange={(e) =>
                              setEditFormData({ ...editFormData, departmentId: e.target.value })
                            }
                            className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl bg-white"
                          >
                            <option value="">Select Department</option>
                            {departments.map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.name} ({d.code})
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {editingUser.role === 'WARDEN' && (
                        <div>
                          <label className="font-bold text-[#4A151B] block mb-1">Hostel</label>
                          <select
                            value={editFormData.hostelId || ''}
                            onChange={(e) =>
                              setEditFormData({ ...editFormData, hostelId: e.target.value })
                            }
                            className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl bg-white"
                          >
                            <option value="">Select Hostel</option>
                            {hostels.map((h) => (
                              <option key={h.id} value={h.id}>
                                {h.name} ({h.gender})
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {editingUser.role === 'WATCHMAN' && (
                        <div>
                          <label className="font-bold text-[#4A151B] block mb-1">Gate Name</label>
                          <input
                            type="text"
                            value={editFormData.gateName || ''}
                            onChange={(e) =>
                              setEditFormData({ ...editFormData, gateName: e.target.value })
                            }
                            className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl"
                          />
                        </div>
                      )}
                    </>
                  )}

                  {/* Student Specific Fields */}
                  {editingUser.role === 'STUDENT' && (
                    <>
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="font-bold text-[#4A151B] block mb-1">Year</label>
                          <select
                            value={editFormData.year || 'I Year'}
                            onChange={(e) =>
                              setEditFormData({ ...editFormData, year: e.target.value })
                            }
                            className="w-full px-2.5 py-2 text-xs border border-[#DEC48E] rounded-xl bg-white"
                          >
                            <option value="I Year">I Year</option>
                            <option value="II Year">II Year</option>
                            <option value="III Year">III Year</option>
                            <option value="IV Year">IV Year</option>
                          </select>
                        </div>
                        <div>
                          <label className="font-bold text-[#4A151B] block mb-1">Section</label>
                          <input
                            type="text"
                            value={editFormData.section || 'A'}
                            onChange={(e) =>
                              setEditFormData({ ...editFormData, section: e.target.value })
                            }
                            className="w-full px-2.5 py-2 text-xs border border-[#DEC48E] rounded-xl"
                          />
                        </div>
                        <div>
                          <label className="font-bold text-[#4A151B] block mb-1">Room No</label>
                          <input
                            type="text"
                            value={editFormData.roomNumber || ''}
                            onChange={(e) =>
                              setEditFormData({ ...editFormData, roomNumber: e.target.value })
                            }
                            className="w-full px-2.5 py-2 text-xs border border-[#DEC48E] rounded-xl"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="font-bold text-[#4A151B] block mb-1">Department</label>
                          <select
                            value={editFormData.departmentId || ''}
                            onChange={(e) =>
                              setEditFormData({ ...editFormData, departmentId: e.target.value })
                            }
                            className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl bg-white"
                          >
                            <option value="">Select Department</option>
                            {departments.map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.name} ({d.code})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="font-bold text-[#4A151B] block mb-1">Hostel</label>
                          <select
                            value={editFormData.hostelId || ''}
                            onChange={(e) =>
                              setEditFormData({ ...editFormData, hostelId: e.target.value })
                            }
                            className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl bg-white"
                          >
                            <option value="">Select Hostel</option>
                            {hostels.map((h) => (
                              <option key={h.id} value={h.id}>
                                {h.name} ({h.gender})
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="font-bold text-[#4A151B] block mb-1">Parent Mobile</label>
                        <input
                          type="tel"
                          value={editFormData.parentMobile || ''}
                          onChange={(e) =>
                            setEditFormData({ ...editFormData, parentMobile: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-[#4A151B] block mb-1">Assigned Mentor</label>
                        <select
                          value={editFormData.mentorId || ''}
                          onChange={(e) =>
                            setEditFormData({ ...editFormData, mentorId: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl bg-white"
                        >
                          <option value="">Select Mentor</option>
                          {staffList.mentors.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name} ({m.username})
                            </option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}

                  <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#EBE0CD]">
                    <button
                      type="button"
                      onClick={() => setEditingUser(null)}
                      className="px-4 py-2 border border-[#DEC48E] rounded-xl text-xs font-bold text-[#4A151B]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isEditSubmitting}
                      className="px-6 py-2.5 bg-[#4A151B] text-white rounded-xl text-xs font-bold shadow-md hover:bg-[#360E13] transition"
                    >
                      {isEditSubmitting ? 'Saving Changes...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* 3. RESET PASSWORD CONFIRMATION MODAL */}
          {resetModalData && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
              <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border-4 border-[#C5A059] overflow-hidden">
                <div className="bg-[#4A151B] text-white px-6 py-4 flex items-center justify-between border-b-2 border-[#C5A059]">
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-5 h-5 text-[#D4AF37]" />
                    <h3 className="text-base font-serif font-bold text-white">
                      Temporary Password Generated
                    </h3>
                  </div>
                  <button
                    onClick={() => setResetModalData(null)}
                    className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-[#5C1D24] transition"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-6 space-y-4 text-xs">
                  <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 p-3.5 rounded-xl flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block text-sm">Password Reset Successful!</span>
                      <p className="text-xs text-emerald-800 mt-0.5">
                        The password for <strong>{resetModalData.userName}</strong> has been reset.
                      </p>
                    </div>
                  </div>

                  <div className="p-4 bg-[#FAF8F5] rounded-xl border border-[#DEC48E] space-y-2">
                    <div className="flex justify-between items-center text-[11px] text-[#786C5E]">
                      <span>Login ID / Register No:</span>
                      <strong className="font-mono text-[#4A151B]">{resetModalData.username}</strong>
                    </div>

                    <div className="pt-2 border-t border-[#EBE0CD]">
                      <span className="text-[10px] font-bold text-[#8C7E6F] uppercase block mb-1">
                        New Temporary Password
                      </span>
                      <div className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border-2 border-[#C5A059]">
                        <span className="font-mono font-bold text-base text-[#4A151B] tracking-wide">
                          {resetModalData.temporaryPassword}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(resetModalData.temporaryPassword)}
                          className="px-3 py-1 bg-[#4A151B] text-[#D4AF37] rounded-lg text-xs font-bold hover:bg-[#360E13] transition flex items-center gap-1"
                        >
                          {copiedPassword ? (
                            <>
                              <Check className="w-3.5 h-3.5" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" /> Copy
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="text-[11px] text-[#786C5E] space-y-1 bg-[#FAF6F0] p-3 rounded-xl border border-[#DEC48E]">
                    <span className="font-bold text-[#4A151B] block">Security Compliance Notice:</span>
                    <p>
                      &bull; Provide these credentials to the authorized user in a secure manner.
                    </p>
                    <p>
                      &bull; Upon logging in, the system will immediately prompt the user to change this temporary password.
                    </p>
                  </div>

                  <button
                    onClick={() => setResetModalData(null)}
                    className="w-full py-2.5 bg-[#4A151B] hover:bg-[#360E13] text-white font-bold rounded-xl text-xs transition"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 4. ADD SINGLE ACCOUNT MODAL */}
          {isAddModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
              <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border-4 border-[#C5A059] overflow-hidden flex flex-col max-h-[92vh]">
                <div className="bg-[#4A151B] text-white px-6 py-4 flex items-center justify-between border-b-2 border-[#C5A059]">
                  <div className="flex items-center gap-2">
                    <UserPlus className="w-5 h-5 text-[#D4AF37]" />
                    <h3 className="text-base font-serif font-bold text-white">
                      Create Single University Account
                    </h3>
                  </div>
                  <button
                    onClick={() => setIsAddModalOpen(false)}
                    className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-[#5C1D24] transition"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleAddSubmit} className="p-6 overflow-y-auto space-y-4 text-xs">
                  <div>
                    <label className="font-bold text-[#4A151B] block mb-1">
                      Institutional Role *
                    </label>
                    <select
                      value={addForm.role}
                      onChange={(e) => setAddForm({ ...addForm, role: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl bg-white"
                    >
                      <option value="MENTOR">Mentor (Faculty)</option>
                      <option value="HOD">Head of Department (HOD)</option>
                      <option value="DEAN">Dean / Assistant Director</option>
                      <option value="WARDEN">Hostel Warden</option>
                      <option value="WATCHMAN">Security Watchman</option>
                      <option value="SUPER_ADMIN">Super Administrator</option>
                      <option value="STUDENT">Student</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-[#4A151B] block mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Dr. A. Senguttuvan"
                      value={addForm.name}
                      onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-[#4A151B] block mb-1">
                        Login ID / Staff ID / Reg No *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. DSU-FAC-0402"
                        value={addForm.username}
                        onChange={(e) =>
                          setAddForm({
                            ...addForm,
                            username: e.target.value,
                            staffId: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl font-mono"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-[#4A151B] block mb-1">
                        Designation
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Associate Professor"
                        value={addForm.designation}
                        onChange={(e) => setAddForm({ ...addForm, designation: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl"
                      />
                    </div>
                  </div>

                  {(addForm.role === 'MENTOR' || addForm.role === 'HOD' || addForm.role === 'STUDENT') && (
                    <div>
                      <label className="font-bold text-[#4A151B] block mb-1">
                        Department Assignment
                      </label>
                      <select
                        value={addForm.departmentId}
                        onChange={(e) => setAddForm({ ...addForm, departmentId: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl bg-white"
                      >
                        <option value="">Select Department</option>
                        {departments.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name} ({d.code})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {(addForm.role === 'WARDEN' || addForm.role === 'STUDENT') && (
                    <div>
                      <label className="font-bold text-[#4A151B] block mb-1">
                        Hostel Assignment
                      </label>
                      <select
                        value={addForm.hostelId}
                        onChange={(e) => setAddForm({ ...addForm, hostelId: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl bg-white"
                      >
                        <option value="">Select Hostel</option>
                        {hostels.map((h) => (
                          <option key={h.id} value={h.id}>
                            {h.name} ({h.gender})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {addForm.role === 'WATCHMAN' && (
                    <div>
                      <label className="font-bold text-[#4A151B] block mb-1">
                        Assigned Gate
                      </label>
                      <input
                        type="text"
                        value={addForm.gateName}
                        onChange={(e) => setAddForm({ ...addForm, gateName: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-[#4A151B] block mb-1">Email</label>
                      <input
                        type="email"
                        placeholder="staff@dsuniversity.ac.in"
                        value={addForm.email}
                        onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-[#4A151B] block mb-1">Mobile</label>
                      <input
                        type="tel"
                        placeholder="+91 94431 XXXXX"
                        value={addForm.mobile}
                        onChange={(e) => setAddForm({ ...addForm, mobile: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-bold text-[#4A151B] block mb-1">
                      Initial Password (Leave blank for auto-generated temporary password)
                    </label>
                    <input
                      type="text"
                      placeholder="Leave blank for secure auto-generation"
                      value={addForm.initialPassword}
                      onChange={(e) =>
                        setAddForm({ ...addForm, initialPassword: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl font-mono"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#EBE0CD]">
                    <button
                      type="button"
                      onClick={() => setIsAddModalOpen(false)}
                      className="px-4 py-2 border border-[#DEC48E] rounded-xl text-xs font-bold text-[#4A151B]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isAddSubmitting}
                      className="px-6 py-2.5 bg-[#4A151B] text-white rounded-xl text-xs font-bold shadow-md hover:bg-[#360E13] transition"
                    >
                      {isAddSubmitting ? 'Provisioning Account...' : 'Create Account'}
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
