'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Lock,
  User,
  ShieldCheck,
  ArrowRight,
  AlertCircle,
  HelpCircle,
  Sparkles,
  KeyRound,
  CheckCircle2,
} from 'lucide-react';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [firstLoginModal, setFirstLoginModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [targetRedirect, setTargetRedirect] = useState('/student');

  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setErrorMsg('Please enter both Register Number / Staff ID and password.');
      return;
    }

    try {
      setIsLoading(true);
      setErrorMsg(null);

      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          password: password.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || 'Authentication failed. Please check credentials.');
        setIsLoading(false);
        return;
      }

      if (data.user?.isFirstLogin) {
        setTargetRedirect(data.redirectUrl || '/student');
        setFirstLoginModal(true);
        setIsLoading(false);
        return;
      }

      router.push(data.redirectUrl || '/student');
      router.refresh();
    } catch (err: any) {
      setErrorMsg('Server connection error. Please try again.');
      setIsLoading(false);
    }
  };

  const handleQuickFill = (userVal: string, passVal: string) => {
    setUsername(userVal);
    setPassword(passVal);
    setErrorMsg(null);
  };

  const handleFirstLoginPasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      alert('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      alert('Passwords do not match.');
      return;
    }

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: password,
          newPassword,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setPasswordSuccess(true);
        setTimeout(() => {
          setFirstLoginModal(false);
          router.push(targetRedirect || '/student');
          router.refresh();
        }, 1500);
      } else {
        alert(data.error || 'Failed to update password');
      }
    } catch (e) {
      alert('Error updating password');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col justify-between">
      {/* Top Header */}
      <header className="bg-[#4A151B] text-white border-b-2 border-[#C5A059] py-3 px-4 shadow">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-full overflow-hidden bg-white p-0.5 border border-[#C5A059]">
              <Image
                src="/images/dsu-logo.png"
                alt="DSU Crest"
                fill
                className="object-contain"
                priority
              />
            </div>
            <div>
              <span className="text-[10px] font-bold text-[#D4AF37] uppercase tracking-wider block">
                Official University Clearance Portal
              </span>
              <span className="text-sm font-serif font-black tracking-wide text-white">
                DHANALAKSHMI SRINIVASAN UNIVERSITY
              </span>
            </div>
          </div>
          <span className="text-xs text-[#EBDBB8] hidden sm:inline">
            Tiruchirappalli, Tamil Nadu
          </span>
        </div>
      </header>

      {/* Main Login Card */}
      <main className="flex-1 flex items-center justify-center p-4 py-8">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border-2 border-[#EBE0CD] overflow-hidden">
          {/* Card Top Branding */}
          <div className="bg-[#4A151B] p-6 text-center text-white relative border-b-2 border-[#C5A059]">
            <div className="relative w-28 h-28 mx-auto mb-3 rounded-full overflow-hidden bg-white p-1 border-2 border-[#C5A059] shadow-lg">
              <Image
                src="/images/dsu-logo.png"
                alt="Dhanalakshmi Srinivasan University"
                fill
                className="object-contain"
                priority
              />
            </div>
            <h1 className="text-lg font-serif font-black text-white tracking-wide uppercase">
              DHANALAKSHMI SRINIVASAN UNIVERSITY
            </h1>
            <h2 className="text-xs font-bold text-[#D4AF37] tracking-widest uppercase mt-1">
              DIGITAL OUTPASS MANAGEMENT SYSTEM
            </h2>
            <p className="text-[11px] text-[#EBDBB8] mt-1">
              Role-Based University Authentication Portal
            </p>
          </div>

          {/* Form */}
          <div className="p-6 sm:p-8 space-y-5">
            {errorMsg && (
              <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl flex items-start gap-2.5 text-xs text-rose-800">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div>{errorMsg}</div>
                  {(errorMsg.includes('tables') || errorMsg.includes('setup-supabase')) && (
                    <a
                      href="/setup-db"
                      className="inline-flex items-center gap-1.5 mt-2 font-bold text-[#4A151B] bg-[#DEC48E] hover:bg-[#C5A059] px-3 py-1.5 rounded-lg text-xs transition shadow-sm"
                    >
                      <span>👉 Click here to Initialize Database Tables in 1-Click</span>
                    </a>
                  )}
                </div>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-[#4A151B] uppercase tracking-wider block mb-1">
                  Register Number / Staff ID
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#C5A059]">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 920421104001 or hod.cse"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm border border-[#DEC48E] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C5A059] bg-[#FAF8F5]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-[#4A151B] uppercase tracking-wider block">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(true)}
                    className="text-[11px] text-[#C5A059] hover:underline font-semibold"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#C5A059]">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    required
                    placeholder="Enter account password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm border border-[#DEC48E] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C5A059] bg-[#FAF8F5]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-[#4A151B] hover:bg-[#360E13] active:bg-[#2B090E] text-white rounded-xl text-sm font-bold shadow-md transition flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <span>Authenticating...</span>
                ) : (
                  <>
                    <span>Sign In to Dashboard</span>
                    <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
                  </>
                )}
              </button>
            </form>

            {/* Quick Demo Credentials Panel */}
            <div className="pt-4 border-t border-[#F5EFE4]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-[#8C7E6F] uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
                  1-Click Demo Accounts:
                </span>
                <span className="text-[10px] text-[#A89885]">Default: Password@123</span>
              </div>

              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => handleQuickFill('920421104001', 'Password@123')}
                  className="px-2 py-1.5 bg-[#FAF6F0] hover:bg-[#F5EDDC] text-[#4A151B] border border-[#DEC48E] rounded-lg text-left truncate font-medium transition"
                  title="Student (Arun Kumar)"
                >
                  🎓 Student
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFill('mentor.cse1', 'Password@123')}
                  className="px-2 py-1.5 bg-[#FAF6F0] hover:bg-[#F5EDDC] text-[#4A151B] border border-[#DEC48E] rounded-lg text-left truncate font-medium transition"
                  title="Faculty Mentor"
                >
                  👨‍🏫 Mentor
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFill('hod.cse', 'Password@123')}
                  className="px-2 py-1.5 bg-[#FAF6F0] hover:bg-[#F5EDDC] text-[#4A151B] border border-[#DEC48E] rounded-lg text-left truncate font-medium transition"
                  title="Department HOD"
                >
                  🏛️ HOD (CSE)
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFill('ad.admin', 'Password@123')}
                  className="px-2 py-1.5 bg-[#FAF6F0] hover:bg-[#F5EDDC] text-[#4A151B] border border-[#DEC48E] rounded-lg text-left truncate font-medium transition"
                  title="Assistant Director"
                >
                  🎖️ Assistant Dir
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFill('warden.cauvery', 'Password@123')}
                  className="px-2 py-1.5 bg-[#FAF6F0] hover:bg-[#F5EDDC] text-[#4A151B] border border-[#DEC48E] rounded-lg text-left truncate font-medium transition"
                  title="Hostel Warden"
                >
                  🏢 Warden
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFill('watchman.gate1', 'Password@123')}
                  className="px-2 py-1.5 bg-[#FAF6F0] hover:bg-[#F5EDDC] text-[#4A151B] border border-[#DEC48E] rounded-lg text-left truncate font-medium transition"
                  title="Gate Watchman"
                >
                  🛡️ Watchman (Gate)
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFill('admin', 'Password@123')}
                  className="col-span-2 px-2 py-1.5 bg-[#FCE7E9] hover:bg-[#F7C6CB] text-[#7E1625] border border-[#DF5D6E] rounded-lg text-center font-bold transition"
                  title="Super Admin"
                >
                  ⚡ Super Admin (Dr. Ramasamy)
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 border-2 border-[#C5A059] shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-[#FAF6F0] border border-[#DEC48E] text-[#4A151B] flex items-center justify-center mx-auto mb-3">
              <KeyRound className="w-6 h-6 text-[#C5A059]" />
            </div>
            <h3 className="text-base font-serif font-bold text-[#4A151B] text-center">
              Account Password Recovery
            </h3>
            <p className="text-xs text-[#6B5E51] text-center mt-2 leading-relaxed">
              In accordance with DSU campus security protocols, student and staff accounts are provisioned by university administration.
            </p>
            <div className="mt-4 p-3 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD] text-xs text-[#5C4D3C] space-y-1.5">
              <p>• <strong>Students:</strong> Contact your assigned Faculty Mentor or Hostel Warden for a password reset request.</p>
              <p>• <strong>Faculty & Staff:</strong> Contact the Registrar / IT Directorate office directly.</p>
              <p>• <strong>Default Initial Password:</strong> <code className="bg-white px-1.5 py-0.5 rounded border border-[#DEC48E] font-bold">Password@123</code></p>
            </div>
            <button
              onClick={() => setShowForgotModal(false)}
              className="mt-5 w-full py-2.5 bg-[#4A151B] text-white rounded-xl text-xs font-bold hover:bg-[#360E13] transition"
            >
              Back to Login
            </button>
          </div>
        </div>
      )}

      {/* First Login Change Password Modal */}
      {firstLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border-4 border-[#C5A059] shadow-2xl">
            <div className="text-center mb-4">
              <div className="w-12 h-12 rounded-full bg-[#FAF6F0] border border-[#DEC48E] text-[#4A151B] flex items-center justify-center mx-auto mb-2">
                <ShieldCheck className="w-6 h-6 text-[#C5A059]" />
              </div>
              <h3 className="text-base font-serif font-bold text-[#4A151B]">
                First-Time Login Security Setup
              </h3>
              <p className="text-xs text-[#6B5E51] mt-1">
                University policy requires you to replace your initial temporary password before proceeding.
              </p>
            </div>

            {passwordSuccess ? (
              <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-xl text-center text-xs text-emerald-800 font-bold flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Password updated successfully! Redirecting...
              </div>
            ) : (
              <form onSubmit={handleFirstLoginPasswordChange} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-[#4A151B] block mb-1">
                    New Secure Password (min 6 characters)
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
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
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-lg focus:ring-2 focus:ring-[#C5A059]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#4A151B] text-white rounded-xl text-xs font-bold hover:bg-[#360E13] transition shadow-md"
                >
                  Save Password & Proceed to Portal
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-[#4A151B] text-white py-3 text-center text-xs border-t border-[#C5A059]">
        <p className="text-[11px] text-[#EBDBB8]">
          © {new Date().getFullYear()} Dhanalakshmi Srinivasan University. All rights reserved.
        </p>
      </footer>
    </div>
  );
}

