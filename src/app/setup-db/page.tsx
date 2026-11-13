'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Database,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
  Server,
  Layers,
  Users,
} from 'lucide-react';

export default function SetupDatabasePage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const runSetup = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('/api/setup-db?secret=dsu2026', {
        method: 'POST',
      });
      const data = await res.json();

      if (!res.ok && !data.success) {
        throw new Error(data.error || 'Failed to initialize database.');
      }

      setResult(data);
    } catch (err: any) {
      setError(err?.message || 'Database initialization encountered an error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex flex-col justify-between text-[#2D231E]">
      {/* Header */}
      <header className="bg-[#4A151B] border-b-2 border-[#C5A059] px-4 py-3 shadow-md">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-full overflow-hidden bg-white p-0.5 border border-[#C5A059]">
              <Image
                src="/images/dsu-logo.png"
                alt="DSU Logo"
                fill
                className="object-contain"
              />
            </div>
            <div>
              <h1 className="text-sm font-serif font-black text-white uppercase tracking-wider">
                DHANALAKSHMI SRINIVASAN UNIVERSITY
              </h1>
              <p className="text-[11px] text-[#D4AF37] tracking-wider uppercase font-medium">
                Cloud Database Setup & Schema Synchronizer
              </p>
            </div>
          </div>
          <Link
            href="/login"
            className="text-xs text-[#EBDBB8] hover:text-white flex items-center gap-1 font-semibold"
          >
            <span>Back to Login</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-3xl w-full mx-auto p-4 sm:p-6 my-auto">
        <div className="bg-white rounded-2xl shadow-xl border-2 border-[#EBE0CD] overflow-hidden">
          <div className="bg-gradient-to-r from-[#4A151B] to-[#5C1B22] p-6 text-white text-center border-b-2 border-[#C5A059]">
            <div className="w-14 h-14 mx-auto mb-3 bg-[#FAF8F5] rounded-full flex items-center justify-center text-[#4A151B] shadow-inner">
              <Database className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-serif font-bold uppercase tracking-wide">
              Supabase PostgreSQL Initialization
            </h2>
            <p className="text-xs text-[#EBDBB8] mt-1 max-w-lg mx-auto">
              Run the official DSU schema migration to create all 14 database tables, 75 high-performance indexes, and seed default university accounts.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Explanatory Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 bg-[#FAF8F5] border border-[#DEC48E] rounded-xl text-center">
                <Layers className="w-5 h-5 text-[#4A151B] mx-auto mb-1" />
                <div className="text-xs font-bold text-[#4A151B]">14 Tables</div>
                <div className="text-[11px] text-[#8C7E6F]">Users, Outpasses, QR Codes, Gates</div>
              </div>
              <div className="div p-3 bg-[#FAF8F5] border border-[#DEC48E] rounded-xl text-center">
                <Server className="w-5 h-5 text-[#4A151B] mx-auto mb-1" />
                <div className="text-xs font-bold text-[#4A151B]">75 Indexes</div>
                <div className="text-[11px] text-[#8C7E6F]">Role-based & date query indexing</div>
              </div>
              <div className="p-3 bg-[#FAF8F5] border border-[#DEC48E] rounded-xl text-center">
                <Users className="w-5 h-5 text-[#4A151B] mx-auto mb-1" />
                <div className="text-xs font-bold text-[#4A151B]">18 Accounts</div>
                <div className="text-[11px] text-[#8C7E6F]">Admin, Mentors, Wardens, Watchmen</div>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-4 bg-rose-50 border border-rose-300 rounded-xl flex items-start gap-3 text-xs text-rose-800">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-bold">Initialization Failed</div>
                  <div>{error}</div>
                  <div className="text-[11px] text-rose-600">
                    Verify that DATABASE_URL in Vercel has valid Supabase credentials and pooling port 6543.
                  </div>
                </div>
              </div>
            )}

            {/* Success Message */}
            {result && (
              <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-xl space-y-3">
                <div className="flex items-center gap-2.5 text-emerald-900 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>{result.message}</span>
                </div>
                <div className="text-xs text-emerald-800 space-y-1">
                  <div>
                    ✔ Schema Statements Executed: <strong>{result.executionSummary?.statementsExecuted || 0}</strong>
                  </div>
                  <div>
                    ✔ Users in Database: <strong>{result.totalUsersInDatabase || 0}</strong>
                  </div>
                </div>
                <div className="pt-2">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#4A151B] hover:bg-[#360E13] text-white text-xs font-bold rounded-xl shadow transition"
                  >
                    <span>Go to Login Screen</span>
                    <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
                  </Link>
                </div>
              </div>
            )}

            {/* Action Button */}
            {!result && (
              <div className="text-center pt-2">
                <button
                  onClick={runSetup}
                  disabled={loading}
                  className="w-full sm:w-auto px-8 py-3.5 bg-[#4A151B] hover:bg-[#360E13] active:bg-[#2B090E] disabled:bg-[#8C7E6F] text-white text-sm font-bold rounded-xl shadow-lg transition flex items-center justify-center gap-2.5 mx-auto"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-[#D4AF37]" />
                      <span>Creating Tables & Seeding Records...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />
                      <span>Initialize Supabase Database Now</span>
                    </>
                  )}
                </button>
                <p className="text-[11px] text-[#8C7E6F] mt-2">
                  Safe operation: skips existing tables and prevents duplicate entries.
                </p>
              </div>
            )}

            {/* Default Credentials Reference */}
            <div className="border-t border-[#EBE0CD] pt-4">
              <h3 className="text-xs font-bold text-[#4A151B] uppercase tracking-wider mb-2">
                Default University Credentials (Password: Password@123)
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                <div className="p-2 bg-[#FAF8F5] rounded border border-[#EBE0CD]">
                  <span className="font-semibold text-[#4A151B] block">Super Admin</span>
                  <code className="text-[#8C7E6F]">admin</code>
                </div>
                <div className="p-2 bg-[#FAF8F5] rounded border border-[#EBE0CD]">
                  <span className="font-semibold text-[#4A151B] block">Mentor</span>
                  <code className="text-[#8C7E6F]">mentor.cse1</code>
                </div>
                <div className="p-2 bg-[#FAF8F5] rounded border border-[#EBE0CD]">
                  <span className="font-semibold text-[#4A151B] block">HOD</span>
                  <code className="text-[#8C7E6F]">hod.cse</code>
                </div>
                <div className="p-2 bg-[#FAF8F5] rounded border border-[#EBE0CD]">
                  <span className="font-semibold text-[#4A151B] block">Dean / AD</span>
                  <code className="text-[#8C7E6F]">dean.et</code>
                </div>
                <div className="p-2 bg-[#FAF8F5] rounded border border-[#EBE0CD]">
                  <span className="font-semibold text-[#4A151B] block">Warden</span>
                  <code className="text-[#8C7E6F]">warden.boys</code>
                </div>
                <div className="p-2 bg-[#FAF8F5] rounded border border-[#EBE0CD]">
                  <span className="font-semibold text-[#4A151B] block">Student</span>
                  <code className="text-[#8C7E6F]">920421104001</code>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-4 text-xs text-[#8C7E6F]">
        © 2026 Dhanalakshmi Srinivasan University. All rights reserved.
      </footer>
    </div>
  );
}
