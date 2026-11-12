'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User,
  ShieldCheck,
  Building,
  GraduationCap,
  Phone,
  Lock,
  ArrowLeft,
  KeyRound,
  CheckCircle2,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';

export default function StudentProfilePage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdMsg, setPwdMsg] = useState<{ text: string; error?: boolean } | null>(null);

  const router = useRouter();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
      } else {
        router.push('/login');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);

    if (newPassword.length < 6) {
      setPwdMsg({ text: 'New password must be at least 6 characters.', error: true });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPwdMsg({ text: 'New passwords do not match.', error: true });
      return;
    }

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await res.json();
      if (res.ok) {
        setPwdMsg({ text: 'Password successfully changed!' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setPwdMsg({ text: data.error || 'Failed to update password', error: true });
      }
    } catch (err) {
      setPwdMsg({ text: 'Error updating password', error: true });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#4A151B]" />
      </div>
    );
  }

  const student = currentUser?.studentProfile;

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
      <Navbar user={currentUser} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar user={currentUser} />

        <main className="flex-1 p-4 sm:p-8 space-y-8 overflow-y-auto">
          <div>
            <Link
              href="/student"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A151B] hover:text-[#C5A059] transition mb-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Dashboard
            </Link>
            <h1 className="text-xl sm:text-2xl font-serif font-black text-[#4A151B]">
              Student Academic Profile
            </h1>
            <p className="text-xs text-[#6B5E51]">
              University official student registration & assignment record
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Profile Card */}
            <div className="bg-white rounded-2xl border-2 border-[#C5A059] p-6 shadow-md text-center">
              <div className="relative w-36 h-36 mx-auto rounded-full overflow-hidden border-4 border-[#C5A059] bg-[#FAF8F5] shadow-inner mb-4">
                <Image
                  src={student?.photoUrl || '/images/default-avatar.svg'}
                  alt={currentUser?.name || 'Student'}
                  fill
                  className="object-cover"
                />
              </div>

              <h2 className="text-lg font-serif font-bold text-[#4A151B] uppercase">
                {currentUser?.name}
              </h2>
              <p className="text-xs font-mono font-bold text-[#C5A059] mt-0.5">
                Reg No: {student?.registerNumber}
              </p>
              <span className="inline-block mt-2 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-300 rounded-full text-[11px] font-semibold">
                Status: Enrolled Regular Student
              </span>

              <div className="mt-6 pt-6 border-t border-[#F5EFE4] text-left text-xs space-y-3">
                <div>
                  <span className="text-[10px] text-[#8C7E6F] uppercase font-bold block">Programme</span>
                  <p className="font-semibold text-[#2D1810]">{student?.department?.name}</p>
                </div>
                <div>
                  <span className="text-[10px] text-[#8C7E6F] uppercase font-bold block">Assigned Hostel & Room</span>
                  <p className="font-semibold text-[#2D1810]">{student?.hostel?.name} (Room {student?.roomNumber})</p>
                </div>
                <div>
                  <span className="text-[10px] text-[#8C7E6F] uppercase font-bold block">Contact Numbers</span>
                  <p className="font-semibold text-[#2D1810]">Student: {student?.studentMobile}</p>
                  <p className="font-semibold text-[#2D1810]">Parent: {student?.parentMobile}</p>
                </div>
              </div>
            </div>

            {/* Right Information & Security */}
            <div className="lg:col-span-2 space-y-6">
              {/* Assignment details */}
              <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm space-y-4">
                <h3 className="text-sm font-serif font-bold text-[#4A151B] uppercase tracking-wider flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#C5A059]" />
                  Designated University Approval Authorities
                </h3>
                <p className="text-xs text-[#6B5E51]">
                  As per university protocol, all outpass applications are permanently mapped to your designated faculty mentor and department head.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD]">
                    <span className="text-[10px] font-bold text-[#C5A059] uppercase block">Faculty Mentor</span>
                    <p className="text-sm font-bold text-[#4A151B] mt-1">{student?.mentor?.name}</p>
                    <p className="text-[11px] text-[#6B5E51] mt-0.5">{student?.mentor?.designation || 'Assistant Professor'}</p>
                    <p className="text-[11px] text-[#8C7E6F] mt-1">Phone: {student?.mentor?.mobile || 'Campus Intercom'}</p>
                  </div>

                  <div className="p-4 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD]">
                    <span className="text-[10px] font-bold text-[#C5A059] uppercase block">Head of Department (HOD)</span>
                    <p className="text-sm font-bold text-[#4A151B] mt-1">{student?.hod?.name}</p>
                    <p className="text-[11px] text-[#6B5E51] mt-0.5">{student?.hod?.designation || 'Head of Department'}</p>
                    <p className="text-[11px] text-[#8C7E6F] mt-1">Email: {student?.hod?.email || 'hod@dsuniversity.ac.in'}</p>
                  </div>
                </div>
              </div>

              {/* Password Management */}
              <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm space-y-4">
                <h3 className="text-sm font-serif font-bold text-[#4A151B] uppercase tracking-wider flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-[#C5A059]" />
                  Change Account Password
                </h3>

                {pwdMsg && (
                  <div
                    className={`p-3 rounded-xl text-xs font-semibold ${
                      pwdMsg.error
                        ? 'bg-rose-50 text-rose-800 border border-rose-300'
                        : 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                    }`}
                  >
                    {pwdMsg.text}
                  </div>
                )}

                <form onSubmit={handleChangePassword} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-[#4A151B] block mb-1">
                      Current Password
                    </label>
                    <input
                      type="password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter existing password"
                      className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-lg focus:ring-2 focus:ring-[#C5A059]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-[#4A151B] block mb-1">
                        New Password (min 6 chars)
                      </label>
                      <input
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="New password"
                        className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-lg focus:ring-2 focus:ring-[#C5A059]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-[#4A151B] block mb-1">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Repeat new password"
                        className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-lg focus:ring-2 focus:ring-[#C5A059]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#4A151B] text-white rounded-xl text-xs font-bold hover:bg-[#360E13] transition shadow-sm"
                  >
                    Update Password
                  </button>
                </form>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

