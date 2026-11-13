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
  Copy,
  Check,
  ExternalLink,
} from 'lucide-react';
import { SUPABASE_INIT_SQL } from '@/lib/supabaseInitSql';
import { SUPABASE_SEED_SQL } from '@/lib/supabaseSeedSql';

export default function SetupDatabasePage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedInit, setCopiedInit] = useState(false);
  const [copiedSeed, setCopiedSeed] = useState(false);

  const handleCopySeedSql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SEED_SQL);
      setCopiedSeed(true);
      setTimeout(() => setCopiedSeed(false), 3000);
    } catch (e) {
      alert('Unable to copy automatically. Please open /api/supabase-seed to view and copy.');
    }
  };

  const handleCopyInitSql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_INIT_SQL);
      setCopiedInit(true);
      setTimeout(() => setCopiedInit(false), 3000);
    } catch (e) {
      alert('Unable to copy automatically. Please open /api/supabase-sql to view and copy the raw SQL.');
    }
  };

  const runSetup = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('/api/setup-db?secret=dsu2026', {
        method: 'POST',
      });
      
      const text = await res.text();
      let data: any = {};
      try {
        data = JSON.parse(text);
      } catch (parseErr) {
        if (text.includes('FUNCTION_INVOCATION_TIMEOUT') || text.includes('An error occurred')) {
          throw new Error(
            'Vercel serverless function timed out (Vercel Free enforces a 10s execution limit). Please use Method 1 below to paste the SQL directly into Supabase SQL Editor in 5 seconds.'
          );
        }
        throw new Error(text || 'Unexpected non-JSON response from server.');
      }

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
        <div className="max-w-5xl mx-auto flex items-center justify-between">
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
                Cloud Database Initialization Hub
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
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 my-auto">
        <div className="bg-white rounded-2xl shadow-xl border-2 border-[#EBE0CD] overflow-hidden">
          {/* Top Banner */}
          <div className="bg-gradient-to-r from-[#4A151B] to-[#5C1B22] p-6 text-white text-center border-b-2 border-[#C5A059]">
            <div className="w-14 h-14 mx-auto mb-3 bg-[#FAF8F5] rounded-full flex items-center justify-center text-[#4A151B] shadow-inner">
              <Database className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-serif font-bold uppercase tracking-wide">
              Supabase PostgreSQL Database Setup
            </h2>
            <p className="text-xs text-[#EBDBB8] mt-1 max-w-lg mx-auto">
              Initialize the complete official university schema: 14 tables, 75 indexes, constraints, and 18 pre-configured accounts.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Overview Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 bg-[#FAF8F5] border border-[#DEC48E] rounded-xl text-center">
                <Layers className="w-5 h-5 text-[#4A151B] mx-auto mb-1" />
                <div className="text-xs font-bold text-[#4A151B]">14 Tables</div>
                <div className="text-[11px] text-[#8C7E6F]">Users, Outpasses, QR Codes, Gates</div>
              </div>
              <div className="p-3 bg-[#FAF8F5] border border-[#DEC48E] rounded-xl text-center">
                <Server className="w-5 h-5 text-[#4A151B] mx-auto mb-1" />
                <div className="text-xs font-bold text-[#4A151B]">75 Indexes</div>
                <div className="text-[11px] text-[#8C7E6F]">High-speed queries & constraints</div>
              </div>
              <div className="p-3 bg-[#FAF8F5] border border-[#DEC48E] rounded-xl text-center">
                <Users className="w-5 h-5 text-[#4A151B] mx-auto mb-1" />
                <div className="text-xs font-bold text-[#4A151B]">18 Accounts</div>
                <div className="text-[11px] text-[#8C7E6F]">Admin, Mentors, Wardens, Students</div>
              </div>
            </div>

            {/* Error Message if any */}
            {error && (
              <div className="p-4 bg-amber-50 border border-amber-300 rounded-xl flex items-start gap-3 text-xs text-amber-900">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-bold">Notice</div>
                  <div>{error}</div>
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
                  <div>✔ Total Users Configured: <strong>{result.totalUsersInDatabase || 0}</strong></div>
                </div>
                <div className="pt-2">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#4A151B] hover:bg-[#360E13] text-white text-xs font-bold rounded-xl shadow transition"
                  >
                    <span>Proceed to Login Screen</span>
                    <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
                  </Link>
                </div>
              </div>
            )}

            {/* PRIMARY METHOD: Supabase SQL Editor (100% Reliable & 0-Second Execution) */}
            <div className="p-5 bg-[#FAF8F5] border-2 border-[#DEC48E] rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#4A151B] text-[#D4AF37] font-bold text-xs flex items-center justify-center">
                    1
                  </span>
                  <h3 className="text-sm font-bold text-[#4A151B] uppercase tracking-wider">
                    Recommended: Run via Supabase SQL Editor (Instant & 100% Reliable)
                  </h3>
                </div>
                <span className="text-[10px] font-bold bg-[#DEC48E] text-[#4A151B] px-2 py-0.5 rounded-full uppercase">
                  Fastest
                </span>
              </div>

              <p className="text-xs text-[#5C4A3A]">
                Because Supabase runs queries directly on its PostgreSQL server, pasting the initialization script takes <strong>under 1 second</strong> and completely avoids Vercel&apos;s 10-second serverless execution limits.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={handleCopySeedSql}
                  className="px-4 py-2.5 bg-[#4A151B] hover:bg-[#360E13] text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-2"
                >
                  {copiedSeed ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>Copied Accounts Seed SQL!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-[#D4AF37]" />
                      <span>Copy Accounts Seed SQL (Fix &quot;User Not Found&quot;)</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleCopyInitSql}
                  className="px-4 py-2.5 bg-white hover:bg-[#FAF8F5] border border-[#DEC48E] text-[#4A151B] text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-2"
                >
                  {copiedInit ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span>Copied Full Schema SQL!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-[#C5A059]" />
                      <span>Copy Full Schema SQL</span>
                    </>
                  )}
                </button>

                <a
                  href="https://supabase.com/dashboard"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 bg-white hover:bg-[#FAF8F5] border border-[#DEC48E] text-[#4A151B] text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-2"
                >
                  <span>Open Supabase Dashboard</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#C5A059]" />
                </a>

                <a
                  href="/api/supabase-seed"
                  target="_blank"
                  className="px-3 py-2 text-[11px] text-[#8C7E6F] hover:text-[#4A151B] font-semibold flex items-center gap-1 underline"
                >
                  <span>View Seed SQL</span>
                </a>
              </div>

              {/* Instructions steps */}
              <div className="text-xs text-[#5C4A3A] bg-white p-3.5 rounded-xl border border-[#EBE0CD] space-y-1.5">
                <div className="font-bold text-[#4A151B]">Simple 3-Step Execution:</div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-[#C5A059]">1.</span>
                  <span>Click <strong>&quot;Copy Accounts Seed SQL&quot;</strong> above.</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-[#C5A059]">2.</span>
                  <span>In Supabase Dashboard &rarr; <strong>SQL Editor</strong> &rarr; Click <strong>New Query</strong>.</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-[#C5A059]">3.</span>
                  <span>Paste and click the green <strong>Run</strong> button (or press <code>Ctrl+Enter</code>).</span>
                </div>
              </div>
            </div>

            {/* METHOD 2: Web API Trigger */}
            <div className="p-4 bg-white border border-[#EBE0CD] rounded-2xl space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#FAF8F5] border border-[#DEC48E] text-[#4A151B] font-bold text-xs flex items-center justify-center">
                  2
                </span>
                <h3 className="text-xs font-bold text-[#4A151B] uppercase tracking-wider">
                  Alternative: Direct Serverless Trigger
                </h3>
              </div>
              <p className="text-[11px] text-[#8C7E6F]">
                Trigger database schema creation directly via Vercel serverless function. (Note: May hit Vercel&apos;s 10-second timeout on slower connections).
              </p>
              <button
                onClick={runSetup}
                disabled={loading}
                className="px-4 py-2 bg-[#FAF8F5] hover:bg-[#F3EDE2] border border-[#DEC48E] text-[#4A151B] text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#C5A059]" />
                    <span>Executing via Serverless...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 text-[#C5A059]" />
                    <span>Run via Web API</span>
                  </>
                )}
              </button>
            </div>

            {/* Default Credentials Reference */}
            <div className="border-t border-[#EBE0CD] pt-4">
              <h3 className="text-xs font-bold text-[#4A151B] uppercase tracking-wider mb-2">
                Default Credentials Ready After Setup (Password: Password@123)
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
                  <code className="text-[#8C7E6F]">warden.cauvery</code>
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
