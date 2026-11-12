'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Users,
  ChevronDown,
  GraduationCap,
  UserCheck,
  Building,
  Award,
  ShieldCheck,
  Shield,
  KeyRound,
  Check,
} from 'lucide-react';

const DEMO_ACCOUNTS = [
  {
    role: 'STUDENT',
    title: 'Student (Arun Kumar)',
    username: '920421104001',
    password: 'Password@123',
    icon: GraduationCap,
    badgeColor: 'bg-blue-100 text-blue-800',
    description: 'III Year CSE • Active Pass with QR',
  },
  {
    role: 'MENTOR',
    title: 'Mentor (Prof. Vijay Anand)',
    username: 'mentor.cse1',
    password: 'Password@123',
    icon: UserCheck,
    badgeColor: 'bg-amber-100 text-amber-800',
    description: 'Faculty Mentor • CSE Dept',
  },
  {
    role: 'HOD',
    title: 'HOD (Dr. R. Kavitha)',
    username: 'hod.cse',
    password: 'Password@123',
    icon: Building,
    badgeColor: 'bg-indigo-100 text-indigo-800',
    description: 'Head of Department • CSE',
  },
  {
    role: 'ASSISTANT_DIRECTOR',
    title: 'Assistant Director (Dr. Sundararajan)',
    username: 'ad.admin',
    password: 'Password@123',
    icon: Award,
    badgeColor: 'bg-purple-100 text-purple-800',
    description: 'AD • Student & Academic Affairs',
  },
  {
    role: 'WARDEN',
    title: 'Warden (Mr. K. Arulmurugan)',
    username: 'warden.cauvery',
    password: 'Password@123',
    icon: ShieldCheck,
    badgeColor: 'bg-teal-100 text-teal-800',
    description: 'Chief Warden • Cauvery Boys Hostel',
  },
  {
    role: 'WATCHMAN',
    title: 'Watchman (S. Palanivel)',
    username: 'watchman.gate1',
    password: 'Password@123',
    icon: Shield,
    badgeColor: 'bg-emerald-100 text-emerald-800',
    description: 'Gate Security • Main Gate 1 (QR Scanner)',
  },
  {
    role: 'SUPER_ADMIN',
    title: 'Super Admin (Dr. Ramasamy)',
    username: 'admin',
    password: 'Password@123',
    icon: KeyRound,
    badgeColor: 'bg-red-100 text-red-800',
    description: 'Registrar & System Administrator',
  },
];

export default function DemoAccountSwitcher({ currentRole }: { currentRole?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [loadingUser, setLoadingUser] = useState<string | null>(null);
  const router = useRouter();

  const handleQuickLogin = async (account: typeof DEMO_ACCOUNTS[0]) => {
    try {
      setLoadingUser(account.username);
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: account.username,
          password: account.password,
        }),
      });

      const data = await res.json();
      if (res.ok && data.redirectUrl) {
        setIsOpen(false);
        router.push(data.redirectUrl);
        router.refresh();
      } else {
        alert(data.error || 'Failed to switch account');
      }
    } catch (err) {
      console.error('Error switching account:', err);
    } finally {
      setLoadingUser(null);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 bg-[#FAF6F0] hover:bg-[#F5EDDC] text-[#4A151B] border border-[#DEC48E] rounded-lg text-xs font-semibold transition shadow-sm"
        title="Switch between any of the 7 user roles"
      >
        <Users className="w-3.5 h-3.5 text-[#C5A059]" />
        <span className="hidden sm:inline">Role Switcher:</span>
        <span className="font-bold text-[#4A151B]">
          {currentRole ? currentRole.replace(/_/g, ' ') : 'Switch Role'}
        </span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/20"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border-2 border-[#DEC48E] z-50 overflow-hidden py-2 animate-in fade-in slide-in-from-top-2">
            <div className="px-4 py-2 border-b border-[#F5EFE4] bg-[#FAF8F5]">
              <span className="text-[10px] font-bold text-[#C5A059] uppercase tracking-wider block">
                DSU Test Accounts & Roles
              </span>
              <p className="text-xs text-[#6B5E51]">
                Click any role to log in instantly:
              </p>
            </div>

            <div className="max-h-96 overflow-y-auto divide-y divide-[#F5EFE4]">
              {DEMO_ACCOUNTS.map((account) => {
                const Icon = account.icon;
                const isSelected = currentRole === account.role;
                const isLoading = loadingUser === account.username;

                return (
                  <button
                    key={account.username}
                    onClick={() => handleQuickLogin(account)}
                    disabled={isLoading}
                    className={`w-full text-left px-4 py-2.5 flex items-start gap-3 hover:bg-[#FAF6F0] transition ${
                      isSelected ? 'bg-[#FDFBF7] font-semibold' : ''
                    }`}
                  >
                    <div className="p-2 rounded-lg bg-[#FAF6F0] text-[#4A151B] border border-[#DEC48E] mt-0.5 shrink-0">
                      <Icon className="w-4 h-4 text-[#C5A059]" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#4A151B] truncate">
                          {account.title}
                        </span>
                        {isSelected && (
                          <span className="flex items-center gap-1 text-[10px] text-emerald-700 font-bold">
                            <Check className="w-3 h-3" /> Active
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#786C5E] mt-0.5 truncate">
                        {account.description}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] font-mono text-[#8C7E6F]">
                          ID: {account.username}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

