'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FilePlus,
  History,
  User,
  Users,
  Building,
  Award,
  ShieldCheck,
  QrCode,
  LogOut,
  LogIn,
  Settings,
  BarChart3,
  GraduationCap,
  ShieldAlert,
  FileText,
  Activity,
  UserCog,
  FileCheck2,
  ScrollText,
  Compass,
  FileSpreadsheet,
  UserPlus,
  ArrowRightLeft,
} from 'lucide-react';

interface SidebarProps {
  user: any;
}

export default function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();

  const role = user?.role;

  let navItems: { label: string; href: string; icon: any }[] = [];

  switch (role) {
    case 'STUDENT':
      navItems = [
        { label: 'My Dashboard', href: '/student', icon: LayoutDashboard },
        { label: 'Apply for Outpass', href: '/student/apply', icon: FilePlus },
        { label: 'Outpass History', href: '/student/history', icon: History },
        { label: 'Student Profile', href: '/student/profile', icon: User },
      ];
      break;

    case 'MENTOR':
      navItems = [
        { label: 'Pending Approvals', href: '/mentor', icon: LayoutDashboard },
        { label: 'Assigned Students', href: '/mentor/students', icon: Users },
        { label: 'Approval History', href: '/mentor/history', icon: History },
      ];
      break;

    case 'HOD':
      navItems = [
        { label: 'Department Approvals', href: '/hod', icon: LayoutDashboard },
        { label: 'Department Students', href: '/hod/students', icon: GraduationCap },
        { label: 'Approval History', href: '/hod/history', icon: History },
      ];
      break;

    case 'ASSISTANT_DIRECTOR':
      navItems = [
        { label: 'AD Sanction Queue', href: '/ad', icon: LayoutDashboard },
        { label: 'All University Requests', href: '/ad/all', icon: FileText },
        { label: 'Sanction History', href: '/ad/history', icon: History },
      ];
      break;

    case 'WARDEN':
      navItems = [
        { label: 'Hostel Clearances', href: '/warden', icon: LayoutDashboard },
        { label: 'Hostel Residents', href: '/warden/residents', icon: Building },
        { label: 'Gate Logs & History', href: '/warden/history', icon: History },
      ];
      break;

    case 'WATCHMAN':
      navItems = [
        { label: 'Gate QR Scanner', href: '/watchman', icon: QrCode },
        { label: 'Currently Outside', href: '/watchman/outside', icon: LogOut },
        { label: 'Today Gate Activity', href: '/watchman/logs', icon: History },
      ];
      break;

    case 'SUPER_ADMIN':
      navItems = [
        { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
        { label: 'Account Management', href: '/admin/users', icon: Users },
        { label: 'Bulk Student Import', href: '/admin/bulk-import', icon: FileSpreadsheet },
        { label: 'Student Management', href: '/admin/students', icon: GraduationCap },
        { label: 'Faculty Management', href: '/admin/faculty', icon: UserCog },
        { label: 'Staff Account Creation', href: '/admin/staff-create', icon: UserPlus },
        { label: 'Department Management', href: '/admin/departments', icon: Building },
        { label: 'Hostel Management', href: '/admin/hostels', icon: ShieldCheck },
        { label: 'Student and Staff Mapping', href: '/admin/mapping', icon: ArrowRightLeft },
        { label: 'Outpass Management', href: '/admin/outpasses', icon: FileCheck2 },
        { label: 'Live Campus Movement', href: '/admin/live-movement', icon: Activity },
        { label: 'Reports', href: '/admin/reports', icon: BarChart3 },
        { label: 'Audit Logs', href: '/admin/audit-logs', icon: ScrollText },
        { label: 'System Settings', href: '/admin/settings', icon: Settings },
      ];
      break;

    default:
      navItems = [{ label: 'Dashboard', href: '/login', icon: LayoutDashboard }];
      break;
  }

  return (
    <aside className="w-64 bg-white border-r border-[#EBE0CD] flex flex-col shrink-0 min-h-[calc(100vh-4.5rem)] shadow-sm">
      {/* Role Banner */}
      <div className="p-4 border-b border-[#F5EFE4] bg-[#FAF8F5]">
        <span className="text-[10px] font-bold text-[#C5A059] uppercase tracking-wider block">
          Current Portal
        </span>
        <h2 className="text-sm font-serif font-bold text-[#4A151B]">
          {role?.replace(/_/g, ' ')} DASHBOARD
        </h2>
        {user?.studentProfile && (
          <p className="text-[11px] font-mono text-[#6B5E51] mt-0.5">
            Reg: {user.studentProfile.registerNumber}
          </p>
        )}
        {user?.designation && (
          <p className="text-[11px] text-[#6B5E51] mt-0.5 truncate">
            {user.designation}
          </p>
        )}
      </div>

      {/* Nav list */}
      <nav className="p-3 space-y-1 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition ${
                isActive
                  ? 'bg-[#4A151B] text-white shadow-sm'
                  : 'text-[#5C4D3C] hover:bg-[#FAF6F0] hover:text-[#4A151B]'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? 'text-[#D4AF37]' : 'text-[#C5A059]'
                }`}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Security Footer Notice */}
      <div className="p-4 border-t border-[#F5EFE4] text-[10px] text-[#8C7E6F] bg-[#FAF8F5]">
        <div className="flex items-center gap-1.5 font-bold text-[#4A151B] mb-1">
          <ShieldAlert className="w-3.5 h-3.5 text-[#C5A059]" />
          <span>Security Protocol Active</span>
        </div>
        <p>All outpass generation, approval, gate transactions & logs are digitally signed.</p>
      </div>
    </aside>
  );
}

