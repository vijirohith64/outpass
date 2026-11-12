import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import Image from 'next/image';
import Link from 'next/link';
import {
  GraduationCap,
  ShieldCheck,
  CheckCircle2,
  QrCode,
  Users,
  Building,
  ArrowRight,
  Clock,
  Sparkles,
} from 'lucide-react';

export default async function HomePage() {
  const user = await getCurrentUser();

  if (user) {
    switch (user.role) {
      case 'SUPER_ADMIN':
        redirect('/admin');
      case 'ASSISTANT_DIRECTOR':
        redirect('/ad');
      case 'HOD':
        redirect('/hod');
      case 'MENTOR':
        redirect('/mentor');
      case 'WARDEN':
        redirect('/warden');
      case 'WATCHMAN':
        redirect('/watchman');
      case 'STUDENT':
      default:
        redirect('/student');
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col justify-between">
      {/* Top Banner */}
      <header className="bg-[#4A151B] text-white border-b-2 border-[#C5A059] py-3 px-4 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12 rounded-full overflow-hidden bg-white p-0.5 border border-[#C5A059] shrink-0">
              <Image
                src="/images/dsu-logo.png"
                alt="DSU Logo"
                fill
                className="object-contain"
                priority
              />
            </div>
            <div>
              <span className="text-[10px] font-bold text-[#D4AF37] uppercase tracking-wider block">
                Official University Portal
              </span>
              <span className="text-sm sm:text-base font-serif font-black tracking-wide text-white">
                DHANALAKSHMI SRINIVASAN UNIVERSITY
              </span>
            </div>
          </div>

          <Link
            href="/login"
            className="px-5 py-2 bg-[#C5A059] hover:bg-[#D4AF37] text-[#4A151B] rounded-lg text-xs font-bold transition shadow-md flex items-center gap-1.5"
          >
            Portal Login <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col justify-center items-center text-center">
        <div className="relative w-36 h-36 mb-6 rounded-full p-2 bg-white shadow-2xl border-4 border-[#C5A059] animate-in zoom-in-95 duration-500">
          <Image
            src="/images/dsu-logo.png"
            alt="Dhanalakshmi Srinivasan University"
            fill
            className="object-contain p-1"
            priority
          />
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF6F0] border border-[#DEC48E] text-[#4A151B] text-xs font-bold uppercase tracking-wider mb-4 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
          Digital Campus Governance System
        </div>

        <h1 className="text-3xl sm:text-5xl font-serif font-black text-[#4A151B] tracking-tight max-w-4xl leading-tight">
          DHANALAKSHMI SRINIVASAN UNIVERSITY
        </h1>
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#C5A059] mt-2 tracking-wide">
          DIGITAL OUTPASS MANAGEMENT SYSTEM
        </h2>

        <p className="mt-4 text-sm sm:text-base text-[#6B5E51] max-w-2xl leading-relaxed">
          Transforming traditional paper outpasses into an automated, multi-tiered digital approval workflow with instant QR-coded mobile verification for seamless campus security.
        </p>

        {/* Feature Cards Grid */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-5xl text-left">
          <div className="bg-white p-5 rounded-xl border border-[#EBE0CD] shadow-sm hover:shadow-md transition">
            <div className="w-10 h-10 rounded-lg bg-[#FAF6F0] border border-[#DEC48E] flex items-center justify-center text-[#4A151B] mb-3">
              <GraduationCap className="w-5 h-5 text-[#C5A059]" />
            </div>
            <h3 className="font-bold text-[#4A151B] text-sm">Online Student Application</h3>
            <p className="text-xs text-[#786C5E] mt-1">
              Apply online 24/7 with pre-populated academic credentials and real-time approval tracking.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-[#EBE0CD] shadow-sm hover:shadow-md transition">
            <div className="w-10 h-10 rounded-lg bg-[#FAF6F0] border border-[#DEC48E] flex items-center justify-center text-[#4A151B] mb-3">
              <CheckCircle2 className="w-5 h-5 text-[#C5A059]" />
            </div>
            <h3 className="font-bold text-[#4A151B] text-sm">4-Tier Sequential Approval</h3>
            <p className="text-xs text-[#786C5E] mt-1">
              Automated routing: Faculty Mentor → HOD → Assistant Director → Hostel Warden.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-[#EBE0CD] shadow-sm hover:shadow-md transition">
            <div className="w-10 h-10 rounded-lg bg-[#FAF6F0] border border-[#DEC48E] flex items-center justify-center text-[#4A151B] mb-3">
              <QrCode className="w-5 h-5 text-[#C5A059]" />
            </div>
            <h3 className="font-bold text-[#4A151B] text-sm">Live QR Gate Clearance</h3>
            <p className="text-xs text-[#786C5E] mt-1">
              Instant mobile camera verification at university gates with exit & return timestamps.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-[#EBE0CD] shadow-sm hover:shadow-md transition">
            <div className="w-10 h-10 rounded-lg bg-[#FAF6F0] border border-[#DEC48E] flex items-center justify-center text-[#4A151B] mb-3">
              <ShieldCheck className="w-5 h-5 text-[#C5A059]" />
            </div>
            <h3 className="font-bold text-[#4A151B] text-sm">Official Verifiable PDF</h3>
            <p className="text-xs text-[#786C5E] mt-1">
              Tamper-proof digital certificates with university seal, cryptographic token and printable pass.
            </p>
          </div>
        </div>

        {/* Call to action */}
        <div className="mt-12 flex flex-col sm:flex-row gap-4">
          <Link
            href="/login"
            className="px-8 py-3.5 bg-[#4A151B] hover:bg-[#360E13] text-white rounded-xl text-sm font-bold shadow-lg transition flex items-center justify-center gap-2"
          >
            Access DSU Outpass Portal <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
          </Link>
        </div>
      </main>

      {/* University Footer */}
      <footer className="bg-[#4A151B] text-white border-t border-[#C5A059] py-6 px-4 text-center text-xs">
        <p className="font-serif font-bold text-[#EBDBB8]">
          DHANALAKSHMI SRINIVASAN UNIVERSITY, SAMAYAPURAM, TIRUCHIRAPPALLI
        </p>
        <p className="text-[#A89885] mt-1 text-[11px]">
          Approved by UGC & Government of Tamil Nadu • Digital Outpass Management Portal
        </p>
      </footer>
    </div>
  );
}

