import React from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';
import { User, Shield, Key, Mail, Phone, Calendar, ArrowLeft, ShieldCheck } from 'lucide-react';

export default async function AdminProfilePage() {
  const user = await getCurrentUser();

  if (!user || user.role !== 'SUPER_ADMIN') {
    redirect('/login');
  }

  const recentAdminAudits = await prisma.auditLog.findMany({
    where: { userId: user.id },
    take: 5,
    orderBy: { timestamp: 'desc' },
  });

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
      <Navbar user={user} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar user={user} />

        <main className="flex-1 p-4 sm:p-8 space-y-6 overflow-y-auto">
          {/* Top Bar */}
          <div className="flex items-center justify-between">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A151B] hover:text-[#C5A059] transition"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Dashboard
            </Link>
            <span className="text-xs font-serif text-[#8C7E6F]">
              DHANALAKSHMI SRINIVASAN UNIVERSITY
            </span>
          </div>

          <div className="bg-white rounded-2xl border-2 border-[#C5A059] p-6 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF6F0] border border-[#DEC48E] text-[#4A151B] text-[11px] font-bold uppercase tracking-wider mb-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C5A059]" />
                Primary Administrative Identity
              </div>
              <h1 className="text-xl sm:text-2xl font-serif font-black text-[#4A151B]">
                Super Administrator Profile
              </h1>
              <p className="text-xs text-[#6B5E51] mt-0.5">
                Chief executive credentials and security session parameters for Dhanalakshmi Srinivasan University
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Identity Card */}
            <div className="bg-white p-6 rounded-2xl border border-[#EBE0CD] shadow-sm space-y-4 text-center">
              <div className="w-24 h-24 mx-auto rounded-full bg-[#4A151B] text-[#D4AF37] flex items-center justify-center font-serif text-3xl font-black border-4 border-[#C5A059] shadow-md">
                {user.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h3 className="text-lg font-serif font-bold text-[#4A151B]">{user.name}</h3>
                <p className="text-xs font-semibold text-[#8C7E6F]">{user.designation || 'Chief Administrator'}</p>
                <span className="inline-block mt-2 px-3 py-0.5 bg-[#4A151B] text-[#D4AF37] text-[10px] font-bold rounded-full uppercase tracking-wider">
                  SUPER ADMIN
                </span>
              </div>

              <div className="pt-4 border-t border-[#F5EFE4] text-xs text-left space-y-2 text-[#5C4D3C]">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#C5A059]" />
                  <span>{user.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#C5A059]" />
                  <span>{user.mobile || '+91 94431 XXXXX'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#C5A059]" />
                  <span>Active Since {new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</span>
                </div>
              </div>
            </div>

            {/* Security Parameters & Recent Audits */}
            <div className="md:col-span-2 space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-[#EBE0CD] shadow-sm space-y-4">
                <h3 className="text-sm font-serif font-bold text-[#4A151B] flex items-center gap-2">
                  <Key className="w-4 h-4 text-[#C5A059]" />
                  Security Privileges & System Status
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD]">
                    <span className="text-[10px] text-[#8C7E6F] uppercase font-bold block">Account Status</span>
                    <span className="font-bold text-emerald-800">Active & Verified</span>
                  </div>
                  <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD]">
                    <span className="text-[10px] text-[#8C7E6F] uppercase font-bold block">Access Scope</span>
                    <span className="font-bold text-[#4A151B]">Full System (Tier 1 Root)</span>
                  </div>
                  <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD]">
                    <span className="text-[10px] text-[#8C7E6F] uppercase font-bold block">Session Encryption</span>
                    <span className="font-mono font-bold text-[#4A151B]">HS256 JWT Encrypted</span>
                  </div>
                  <div className="p-3 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD]">
                    <span className="text-[10px] text-[#8C7E6F] uppercase font-bold block">Administrative Override</span>
                    <span className="font-bold text-emerald-800">Enabled</span>
                  </div>
                </div>
              </div>

              {/* Recent Actions by this Admin */}
              <div className="bg-white p-6 rounded-2xl border border-[#EBE0CD] shadow-sm space-y-3">
                <h3 className="text-sm font-serif font-bold text-[#4A151B]">
                  My Recent Administrative Activities
                </h3>
                {recentAdminAudits.length === 0 ? (
                  <p className="text-xs text-[#8C7E6F]">No recent administrative overrides executed.</p>
                ) : (
                  <div className="space-y-2">
                    {recentAdminAudits.map((a) => (
                      <div key={a.id} className="p-2.5 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD] text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#4A151B]">{a.action}</span>
                          <span className="text-[10px] text-[#8C7E6F]">
                            {new Date(a.timestamp).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#5C4D3C] mt-0.5 line-clamp-1">{a.details}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

