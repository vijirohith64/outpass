'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  FilePlus,
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  FileText,
  Phone,
  AlertCircle,
  CheckCircle2,
  Send,
  Building,
  User,
  Sun,
  CalendarDays,
  ArrowRight,
  ShieldCheck,
  Check,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';

export default function StudentApplyPage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loadingUser, setLoadingUser] = useState(true);

  // Category Selection
  const [category, setCategory] = useState<'DAY_PASS' | 'REGULAR_OUTPASS' | null>(null);

  // Form states
  const [reason, setReason] = useState('');
  const [destination, setDestination] = useState('');
  const [departureDate, setDepartureDate] = useState('');
  const [departureTime, setDepartureTime] = useState('07:00');
  const [returnDate, setReturnDate] = useState('');
  const [returnTime, setReturnTime] = useState('20:00');
  const [parentMobile, setParentMobile] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const router = useRouter();

  useEffect(() => {
    fetchUserData();
    // Default today's date formatted as YYYY-MM-DD
    const today = new Date().toISOString().split('T')[0];
    setDepartureDate(today);
    setReturnDate(today);
  }, []);

  const fetchUserData = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
        if (data.user?.studentProfile) {
          setParentMobile(data.user.studentProfile.parentMobile || '');
          setEmergencyContact(data.user.studentProfile.studentMobile || '');
        }
      } else {
        router.push('/login');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingUser(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!reason.trim() || !destination.trim() || !departureDate || !returnDate) {
      setErrorMsg('Please fill in all mandatory fields.');
      return;
    }

    if (new Date(returnDate) < new Date(departureDate)) {
      setErrorMsg('Expected return date cannot be earlier than departure date.');
      return;
    }

    if (category === 'DAY_PASS' && departureDate !== returnDate) {
      setErrorMsg('For a Day Pass, the Return Date must be the same as the Departure Date. For multi-day or overnight leave, please select Regular Outpass.');
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch('/api/outpasses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: category || 'REGULAR_OUTPASS',
          reason: reason.trim(),
          destination: destination.trim(),
          departureDate,
          departureTime,
          returnDate,
          returnTime,
          parentMobile: parentMobile.trim(),
          emergencyContact: emergencyContact.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to submit outpass request.');
        setIsSubmitting(false);
        return;
      }

      // Success -> Redirect to newly created Outpass view
      const newRequestId = data.outpass?.requestNumber || data.outpass?.id;
      router.push(`/student/outpass/${newRequestId}`);
    } catch (err: any) {
      setErrorMsg('Network error. Failed to submit outpass.');
      setIsSubmitting(false);
    }
  };

  if (loadingUser) {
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

        <main className="flex-1 p-4 sm:p-8 space-y-6 overflow-y-auto">
          {/* Back link & Title */}
          <div className="flex items-center justify-between">
            <Link
              href="/student"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A151B] hover:text-[#C5A059] transition"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Dashboard
            </Link>
            <span className="text-xs font-serif text-[#8C7E6F]">
              DHANALAKSHMI SRINIVASAN UNIVERSITY
            </span>
          </div>

          <div className="bg-white rounded-2xl border-2 border-[#C5A059] p-6 sm:p-8 shadow-md">
            <div className="border-b border-[#EBE0CD] pb-4 mb-6">
              <span className="text-[10px] font-bold text-[#C5A059] uppercase tracking-wider block">
                Official Electronic Application Portal
              </span>
              <h1 className="text-xl sm:text-2xl font-serif font-black text-[#4A151B]">
                {category === null
                  ? 'Step 1: Select Outpass Category'
                  : category === 'DAY_PASS'
                  ? 'Apply for Day Pass (Same-Day Leave)'
                  : 'Apply for Regular Outpass (Multi-Day / Overnight)'}
              </h1>
              <p className="text-xs text-[#6B5E51] mt-1">
                {category === null
                  ? 'Please select the outpass type appropriate for your movement duration.'
                  : category === 'DAY_PASS'
                  ? 'Day Pass requires Mentor and Warden approvals only. HOD and AD approvals are not required.'
                  : 'Regular Outpass requires 4-tier sequential approvals: Mentor → HOD → Assistant Director → Warden.'}
              </p>
            </div>

            {/* Step 1: Category Selection Cards if no category chosen yet */}
            {category === null ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Option 1: DAY PASS */}
                  <div
                    onClick={() => {
                      setCategory('DAY_PASS');
                      const today = new Date().toISOString().split('T')[0];
                      setDepartureDate(today);
                      setReturnDate(today);
                      setDepartureTime('07:00');
                      setReturnTime('20:00');
                    }}
                    className="group cursor-pointer rounded-2xl border-2 border-[#EBE0CD] hover:border-[#C5A059] bg-[#FAF8F5] hover:bg-white p-6 transition-all duration-300 shadow-sm hover:shadow-lg flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-700">
                          <Sun className="w-6 h-6" />
                        </div>
                        <span className="px-2.5 py-1 bg-amber-50 text-amber-900 border border-amber-200 text-[10px] font-bold rounded-full uppercase tracking-wider">
                          Same-Day Clearance
                        </span>
                      </div>

                      <h3 className="text-lg font-serif font-bold text-[#4A151B] group-hover:text-[#C5A059] transition">
                        1. DAY PASS
                      </h3>
                      <p className="text-xs text-[#6B5E51] mt-2 leading-relaxed">
                        For local errands, medical checkups, shopping, or city travel with return to hostel on the same day within evening curfew.
                      </p>

                      <div className="mt-4 p-3 bg-white rounded-xl border border-[#EBE0CD]">
                        <span className="text-[10px] font-bold text-[#8C7E6F] uppercase block mb-1.5">
                          Streamlined 2-Step Approval:
                        </span>
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4A151B]">
                          <span>Mentor</span>
                          <span className="text-[#C5A059]">→</span>
                          <span>Warden</span>
                          <span className="text-[#C5A059]">→</span>
                          <span className="text-emerald-700 font-bold">QR Ready</span>
                        </div>
                        <p className="text-[10px] text-emerald-800 mt-1 font-medium">
                          ✓ HOD & AD approvals NOT required
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="mt-6 w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center justify-center gap-2"
                    >
                      <span>Proceed with Day Pass</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Option 2: REGULAR OUTPASS */}
                  <div
                    onClick={() => {
                      setCategory('REGULAR_OUTPASS');
                    }}
                    className="group cursor-pointer rounded-2xl border-2 border-[#EBE0CD] hover:border-[#4A151B] bg-[#FAF8F5] hover:bg-white p-6 transition-all duration-300 shadow-sm hover:shadow-lg flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-[#4A151B]/10 border border-[#4A151B]/20 flex items-center justify-center text-[#4A151B]">
                          <CalendarDays className="w-6 h-6" />
                        </div>
                        <span className="px-2.5 py-1 bg-[#4A151B] text-[#D4AF37] text-[10px] font-bold rounded-full uppercase tracking-wider">
                          Overnight / Multi-Day
                        </span>
                      </div>

                      <h3 className="text-lg font-serif font-bold text-[#4A151B] group-hover:text-[#4A151B] transition">
                        2. REGULAR OUTPASS
                      </h3>
                      <p className="text-xs text-[#6B5E51] mt-2 leading-relaxed">
                        For home visits, weekend leaves, family functions, semester breaks, or multi-day university representations outside Tiruchirappalli.
                      </p>

                      <div className="mt-4 p-3 bg-white rounded-xl border border-[#EBE0CD]">
                        <span className="text-[10px] font-bold text-[#8C7E6F] uppercase block mb-1.5">
                          Standard 4-Tier Approval:
                        </span>
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4A151B] flex-wrap">
                          <span>Mentor</span>
                          <span className="text-[#C5A059]">→</span>
                          <span>HOD</span>
                          <span className="text-[#C5A059]">→</span>
                          <span>AD</span>
                          <span className="text-[#C5A059]">→</span>
                          <span>Warden</span>
                        </div>
                        <p className="text-[10px] text-[#6B5E51] mt-1 font-medium">
                          Academic sanction + hostel exit clearance
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="mt-6 w-full py-2.5 bg-[#4A151B] hover:bg-[#360E13] text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center justify-center gap-2"
                    >
                      <span>Proceed with Regular Outpass</span>
                      <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* Active Category Header Bar with change button */}
                <div className="flex items-center justify-between p-3.5 bg-[#FAF6F0] rounded-xl border border-[#C5A059] mb-6">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${category === 'DAY_PASS' ? 'bg-amber-100 text-amber-800' : 'bg-[#4A151B] text-[#D4AF37]'}`}>
                      {category === 'DAY_PASS' ? <Sun className="w-5 h-5" /> : <CalendarDays className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#4A151B]">
                          Selected Category: {category === 'DAY_PASS' ? 'DAY PASS (Same-Day Transit)' : 'REGULAR OUTPASS (Multi-Day/Overnight)'}
                        </span>
                        <span className="px-2 py-0.5 text-[9px] font-bold uppercase rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                          Active
                        </span>
                      </div>
                      <p className="text-[11px] text-[#6B5E51]">
                        {category === 'DAY_PASS'
                          ? 'Approval Chain: Faculty Mentor → Hostel Warden → QR Code'
                          : 'Approval Chain: Faculty Mentor → HOD → Assistant Director → Hostel Warden → QR Code'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCategory(null)}
                    className="px-3 py-1.5 text-xs font-semibold text-[#4A151B] hover:text-[#C5A059] bg-white border border-[#DEC48E] rounded-lg hover:bg-[#FAF8F5] transition shrink-0"
                  >
                    Change Category
                  </button>
                </div>

                {errorMsg && (
                  <div className="p-4 bg-rose-50 border border-rose-300 rounded-xl flex items-start gap-3 mb-6">
                    <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold text-rose-900">Submission Blocked</h4>
                      <p className="text-xs text-rose-800 mt-0.5">{errorMsg}</p>
                    </div>
                  </div>
                )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Auto-populated student information block */}
              <div>
                <h3 className="text-xs font-serif font-bold text-[#4A151B] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <User className="w-4 h-4 text-[#C5A059]" />
                  Section 1: Verified Student Credentials (Auto-Populated)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 bg-[#FAF8F5] p-4 rounded-xl border border-[#EBE0CD] text-xs">
                  <div>
                    <span className="text-[10px] font-bold text-[#8C7E6F] uppercase block">Full Name</span>
                    <p className="font-bold text-[#4A151B] mt-0.5">{currentUser?.name}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#8C7E6F] uppercase block">Register Number</span>
                    <p className="font-mono font-bold text-[#4A151B] mt-0.5">{student?.registerNumber}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#8C7E6F] uppercase block">Department</span>
                    <p className="font-semibold text-[#2D1810] mt-0.5">{student?.department?.name} ({student?.department?.code})</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#8C7E6F] uppercase block">Year & Section</span>
                    <p className="font-semibold text-[#2D1810] mt-0.5">{student?.year} - Section {student?.section}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#8C7E6F] uppercase block">Hostel Name</span>
                    <p className="font-semibold text-[#2D1810] mt-0.5">{student?.hostel?.name}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#8C7E6F] uppercase block">Room Number</span>
                    <p className="font-semibold text-[#2D1810] mt-0.5">{student?.roomNumber}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#8C7E6F] uppercase block">Assigned Mentor</span>
                    <p className="font-semibold text-emerald-800 mt-0.5">{student?.mentor?.name}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#8C7E6F] uppercase block">Assigned HOD</span>
                    <p className="font-semibold text-emerald-800 mt-0.5">{student?.hod?.name}</p>
                  </div>
                </div>
              </div>

              {/* Travel and leave details */}
              <div>
                <h3 className="text-xs font-serif font-bold text-[#4A151B] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#C5A059]" />
                  Section 2: Travel Details & Reason
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold text-[#4A151B] block mb-1">
                      Reason for Leaving Campus *
                    </label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Clearly describe the reason (e.g. Attending National Hackathon, Medical Appointment, Family function, etc.)"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C5A059] bg-[#FAF8F5]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#4A151B] block mb-1">
                      Destination City / Location *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Chennai, Madurai, Trichy"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C5A059] bg-[#FAF8F5]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#4A151B] block mb-1">
                      Parent / Guardian Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 94441 XXXXX"
                      value={parentMobile}
                      onChange={(e) => setParentMobile(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C5A059] bg-[#FAF8F5]"
                    />
                  </div>
                </div>
              </div>

              {/* Schedule Timing */}
              <div>
                <h3 className="text-xs font-serif font-bold text-[#4A151B] uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#C5A059]" />
                  Section 3: Departure and Expected Return Times
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="text-xs font-bold text-[#4A151B] block mb-1">
                      Date of Leaving *
                    </label>
                    <input
                      type="date"
                      required
                      value={departureDate}
                      onChange={(e) => setDepartureDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C5A059] bg-[#FAF8F5]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#4A151B] block mb-1">
                      Expected Departure Time *
                    </label>
                    <input
                      type="time"
                      required
                      value={departureTime}
                      onChange={(e) => setDepartureTime(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C5A059] bg-[#FAF8F5]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#4A151B] block mb-1">
                      Expected Return Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={returnDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C5A059] bg-[#FAF8F5]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#4A151B] block mb-1">
                      Expected Return Time *
                    </label>
                    <input
                      type="time"
                      required
                      value={returnTime}
                      onChange={(e) => setReturnTime(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C5A059] bg-[#FAF8F5]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold text-[#4A151B] block mb-1">
                      Emergency Student Contact Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98401 XXXXX"
                      value={emergencyContact}
                      onChange={(e) => setEmergencyContact(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C5A059] bg-[#FAF8F5]"
                    />
                  </div>
                </div>
              </div>

              {/* Declaration notice */}
              <div className="p-4 bg-[#FAF6F0] rounded-xl border border-[#EBDBB8] text-xs text-[#5C4D3C] space-y-1">
                <span className="font-bold text-[#4A151B] block">Student Declaration:</span>
                <p>
                  I hereby declare that the details furnished above are correct and that I have obtained parental permission for this travel. I undertake to abide strictly by the university hostel rules and report back on or before the scheduled return date and time.
                </p>
              </div>

              {/* Submit Button */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#EBE0CD]">
                <Link
                  href="/student"
                  className="px-5 py-2.5 rounded-xl border border-[#DEC48E] text-xs font-bold text-[#4A151B] hover:bg-[#FAF6F0]"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 py-3 bg-[#4A151B] hover:bg-[#360E13] text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <span>Submitting Application...</span>
                  ) : (
                    <>
                      <Send className="w-4 h-4 text-[#D4AF37]" />
                      <span>Submit Outpass Request</span>
                    </>
                  )}
                </button>
              </div>
            </form>
            </>
          )}
          </div>
        </main>
      </div>
    </div>
  );
}

