'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import {
  Printer,
  Download,
  ShieldCheck,
  Calendar,
  Clock,
  MapPin,
  Building,
  User,
  Phone,
  FileCheck,
} from 'lucide-react';
import StatusBadge from './StatusBadge';

interface DigitalOutpassProps {
  outpass: any;
  showActions?: boolean;
}

export default function DigitalOutpassCard({ outpass, showActions = true }: DigitalOutpassProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const student = outpass.student;
  const approvals = outpass.approvals || [];
  const qrCode = outpass.qrCode;
  const isDayPass = outpass.category === 'DAY_PASS';

  const mentorApp = approvals.find((a: any) => a.stage === 'MENTOR');
  const hodApp = approvals.find((a: any) => a.stage === 'HOD');
  const adApp = approvals.find((a: any) => a.stage === 'ASSISTANT_DIRECTOR');
  const wardenApp = approvals.find((a: any) => a.stage === 'WARDEN');

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    // Standard browser print to PDF / save functionality
    window.print();
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {showActions && (
        <div className="flex items-center justify-end gap-3 mb-4 no-print">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 bg-white text-[#4A151B] border border-[#C5A059] rounded-lg text-sm font-semibold hover:bg-[#FAF6F0] transition shadow-sm"
          >
            <Printer className="w-4 h-4 text-[#C5A059]" />
            Print Outpass
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2 bg-[#4A151B] text-white rounded-lg text-sm font-semibold hover:bg-[#360E13] transition shadow-sm"
          >
            <Download className="w-4 h-4 text-[#D4AF37]" />
            Save as PDF
          </button>
        </div>
      )}

      {/* Official University Certificate / Pass Container */}
      <div
        ref={cardRef}
        className="bg-white rounded-2xl border-4 border-[#C5A059] shadow-xl p-8 relative overflow-hidden print-card"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 50%, rgba(245, 237, 220, 0.25) 0%, rgba(255, 255, 255, 1) 100%)',
        }}
      >
        {/* Decorative corner borders */}
        <div className="absolute top-2 left-2 w-10 h-10 border-t-2 border-l-2 border-[#4A151B] pointer-events-none" />
        <div className="absolute top-2 right-2 w-10 h-10 border-t-2 border-r-2 border-[#4A151B] pointer-events-none" />
        <div className="absolute bottom-2 left-2 w-10 h-10 border-b-2 border-l-2 border-[#4A151B] pointer-events-none" />
        <div className="absolute bottom-2 right-2 w-10 h-10 border-b-2 border-r-2 border-[#4A151B] pointer-events-none" />

        {/* University Header with Official Logo */}
        <div className="flex flex-col sm:flex-row items-center justify-between pb-6 border-b-2 border-[#EBE0CD] gap-4">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="relative w-24 h-24 shrink-0 rounded-full bg-white p-1 shadow-md border-2 border-[#C5A059]">
              <Image
                src="/images/dsu-logo.png"
                alt="Dhanalakshmi Srinivasan University"
                fill
                className="object-contain"
                priority
              />
            </div>
            <div>
              <span className="text-[11px] font-bold text-[#C5A059] uppercase tracking-widest block">
                Official University Clearance Portal
              </span>
              <h1 className="text-xl sm:text-2xl font-serif font-black text-[#4A151B] tracking-wide uppercase">
                DHANALAKSHMI SRINIVASAN UNIVERSITY
              </h1>
              <p className="text-xs text-[#6B5E51] font-medium">
                Samayapuram, Tiruchirappalli – 621 112, Tamil Nadu, India
              </p>
              <div className="mt-1 flex items-center gap-2 justify-center sm:justify-start flex-wrap">
                <span className="px-2 py-0.5 bg-[#4A151B] text-[#D4AF37] text-[10px] font-bold tracking-wider rounded uppercase">
                  DIGITAL OUTPASS
                </span>
                <span className={`px-2 py-0.5 text-[10px] font-bold tracking-wider rounded uppercase ${
                  isDayPass
                    ? 'bg-amber-100 text-amber-900 border border-amber-300'
                    : 'bg-[#F5EDDC] text-[#4A151B] border border-[#C5A059]'
                }`}>
                  {isDayPass ? '☀️ DAY PASS' : '🌙 REGULAR OUTPASS'}
                </span>
                <span className="text-xs font-mono font-bold text-[#4A151B]">
                  ID: {outpass.requestNumber}
                </span>
              </div>
            </div>
          </div>

          <div className="text-center sm:text-right shrink-0">
            <div className="mb-1">
              <StatusBadge status={outpass.status} className="text-sm px-3 py-1 shadow-sm" />
            </div>
            <p className="text-[10px] text-[#7A6B5C]">
              Generated: {new Date(outpass.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </p>
          </div>
        </div>

        {/* Student Details and Photo Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 py-6 border-b border-[#EBE0CD]">
          {/* Photograph */}
          <div className="flex flex-col items-center justify-center text-center">
            <div className="relative w-32 h-36 rounded-lg overflow-hidden border-2 border-[#C5A059] shadow-inner bg-[#FAF8F5]">
              <Image
                src={student?.photoUrl || '/images/default-avatar.svg'}
                alt={student?.user?.name || 'Student'}
                fill
                className="object-cover"
              />
            </div>
            <span className="mt-2 text-[10px] text-[#8C7E6F] uppercase tracking-wider font-semibold">
              Student ID Photo
            </span>
          </div>

          {/* Student Academic Info */}
          <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="bg-[#FAF8F5] p-3 rounded-lg border border-[#EBE0CD]">
              <span className="text-[10px] font-bold text-[#8C7E6F] uppercase">Student Full Name</span>
              <p className="text-sm font-bold text-[#4A151B] uppercase mt-0.5">{student?.user?.name}</p>
            </div>

            <div className="bg-[#FAF8F5] p-3 rounded-lg border border-[#EBE0CD]">
              <span className="text-[10px] font-bold text-[#8C7E6F] uppercase">Register Number</span>
              <p className="text-sm font-mono font-bold text-[#4A151B] mt-0.5">{student?.registerNumber}</p>
            </div>

            <div className="bg-[#FAF8F5] p-3 rounded-lg border border-[#EBE0CD]">
              <span className="text-[10px] font-bold text-[#8C7E6F] uppercase">Department / Programme</span>
              <p className="font-semibold text-[#2D1810] mt-0.5">{student?.department?.name} ({student?.department?.code})</p>
            </div>

            <div className="bg-[#FAF8F5] p-3 rounded-lg border border-[#EBE0CD]">
              <span className="text-[10px] font-bold text-[#8C7E6F] uppercase">Year & Section</span>
              <p className="font-semibold text-[#2D1810] mt-0.5">{student?.year} - Section {student?.section}</p>
            </div>

            <div className="bg-[#FAF8F5] p-3 rounded-lg border border-[#EBE0CD]">
              <span className="text-[10px] font-bold text-[#8C7E6F] uppercase">Hostel & Room Number</span>
              <p className="font-semibold text-[#2D1810] mt-0.5">{student?.hostel?.name} (Room {student?.roomNumber})</p>
            </div>

            <div className="bg-[#FAF8F5] p-3 rounded-lg border border-[#EBE0CD]">
              <span className="text-[10px] font-bold text-[#8C7E6F] uppercase">Emergency / Parent Contact</span>
              <p className="font-semibold text-[#2D1810] mt-0.5">{outpass.parentMobile || student?.parentMobile}</p>
            </div>
          </div>
        </div>

        {/* Travel Information Banner */}
        <div className="py-6 border-b border-[#EBE0CD]">
          <h3 className="text-xs font-serif font-bold text-[#4A151B] uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#C5A059]" />
            Sanctioned Travel Details
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3 bg-[#FAF6F0] rounded-lg border border-[#EBDBB8]">
              <span className="text-[10px] font-bold text-[#8C7E6F] uppercase block">Reason for Outpass</span>
              <p className="font-semibold text-[#4A151B] mt-1">{outpass.reason}</p>
            </div>

            <div className="p-3 bg-[#FAF6F0] rounded-lg border border-[#EBDBB8]">
              <span className="text-[10px] font-bold text-[#8C7E6F] uppercase block">Destination City / Place</span>
              <p className="font-semibold text-[#4A151B] mt-1">{outpass.destination}</p>
            </div>

            <div className="p-3 bg-[#FAF6F0] rounded-lg border border-[#EBDBB8]">
              <span className="text-[10px] font-bold text-[#8C7E6F] uppercase block">Schedule Window</span>
              <p className="font-semibold text-[#4A151B] mt-1">
                Out: {outpass.departureDate} at {outpass.departureTime}
                <br />
                Return: {outpass.returnDate} at {outpass.returnTime}
              </p>
            </div>
          </div>
        </div>

        {/* Digital Approval Record Table */}
        <div className="py-6 border-b border-[#EBE0CD]">
          <h3 className="text-xs font-serif font-bold text-[#4A151B] uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <FileCheck className="w-4 h-4 text-[#C5A059]" />
            Official Digital Approvals Record
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-[#EBE0CD] rounded-lg overflow-hidden">
              <thead className="bg-[#4A151B] text-white">
                <tr>
                  <th className="p-2.5 font-bold">Authority Level</th>
                  <th className="p-2.5 font-bold">Name & Designation</th>
                  <th className="p-2.5 font-bold">Status</th>
                  <th className="p-2.5 font-bold">Approval Timestamp</th>
                  <th className="p-2.5 font-bold">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBE0CD]">
                <tr className="bg-white">
                  <td className="p-2.5 font-semibold text-[#4A151B]">1. Faculty Mentor</td>
                  <td className="p-2.5">{mentorApp?.approverName || student?.mentor?.name || 'Pending'}</td>
                  <td className="p-2.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      {mentorApp?.status || 'PENDING'}
                    </span>
                  </td>
                  <td className="p-2.5 text-[#6B5E51]">
                    {mentorApp ? new Date(mentorApp.timestamp).toLocaleString('en-IN') : '—'}
                  </td>
                  <td className="p-2.5 italic text-[#6B5E51]">{mentorApp?.remarks || '—'}</td>
                </tr>

                <tr className="bg-[#FAF8F5]">
                  <td className="p-2.5 font-semibold text-[#4A151B]">2. Head of Department (HOD)</td>
                  <td className="p-2.5">
                    {isDayPass ? (
                      <span className="text-[#8C7E6F] italic">Not Required for Day Pass</span>
                    ) : (
                      hodApp?.approverName || student?.hod?.name || 'Pending'
                    )}
                  </td>
                  <td className="p-2.5">
                    {isDayPass ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                        NOT REQUIRED
                      </span>
                    ) : (
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        hodApp?.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {hodApp?.status || 'PENDING'}
                      </span>
                    )}
                  </td>
                  <td className="p-2.5 text-[#6B5E51]">
                    {!isDayPass && hodApp ? new Date(hodApp.timestamp).toLocaleString('en-IN') : '—'}
                  </td>
                  <td className="p-2.5 italic text-[#6B5E51]">{!isDayPass ? (hodApp?.remarks || '—') : 'Bypassed workflow'}</td>
                </tr>

                <tr className="bg-white">
                  <td className="p-2.5 font-semibold text-[#4A151B]">3. Assistant Director (AD)</td>
                  <td className="p-2.5">
                    {isDayPass ? (
                      <span className="text-[#8C7E6F] italic">Not Required for Day Pass</span>
                    ) : (
                      adApp?.approverName || 'Dr. S. Sundararajan (AD)'
                    )}
                  </td>
                  <td className="p-2.5">
                    {isDayPass ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                        NOT REQUIRED
                      </span>
                    ) : (
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        adApp?.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {adApp?.status || 'PENDING'}
                      </span>
                    )}
                  </td>
                  <td className="p-2.5 text-[#6B5E51]">
                    {!isDayPass && adApp ? new Date(adApp.timestamp).toLocaleString('en-IN') : '—'}
                  </td>
                  <td className="p-2.5 italic text-[#6B5E51]">{!isDayPass ? (adApp?.remarks || '—') : 'Bypassed workflow'}</td>
                </tr>

                <tr className="bg-[#FAF8F5]">
                  <td className="p-2.5 font-semibold text-[#4A151B]">4. Hostel Warden (Exit Clearance)</td>
                  <td className="p-2.5">{wardenApp?.approverName || student?.hostel?.warden?.name || 'Warden'}</td>
                  <td className="p-2.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      {wardenApp?.status || 'PENDING'}
                    </span>
                  </td>
                  <td className="p-2.5 text-[#6B5E51]">
                    {wardenApp ? new Date(wardenApp.timestamp).toLocaleString('en-IN') : '—'}
                  </td>
                  <td className="p-2.5 italic text-[#6B5E51]">{wardenApp?.remarks || '—'}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Verification QR Code and Gate Security Section */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            {qrCode?.qrCodeDataUrl ? (
              <div className="relative w-32 h-32 p-1 bg-white border-2 border-[#4A151B] rounded-lg shadow-sm">
                <Image
                  src={qrCode.qrCodeDataUrl}
                  alt="Outpass QR Verification"
                  fill
                  className="object-contain"
                />
              </div>
            ) : (
              <div className="w-32 h-32 flex flex-col items-center justify-center p-2 bg-[#F5EFE4] rounded-lg border border-[#DEC48E] text-center">
                <ShieldCheck className="w-8 h-8 text-[#C5A059]" />
                <span className="text-[10px] font-semibold text-[#7A6B5C] mt-1">
                  QR Active Upon Warden Approval
                </span>
              </div>
            )}

            <div>
              <span className="text-xs font-mono font-bold text-[#4A151B] block">
                TOKEN: {qrCode?.qrPayload || 'PENDING_APPROVAL'}
              </span>
              <p className="text-[11px] text-[#6B5E51] mt-1 max-w-sm">
                Digitally generated outpass. Verify authenticity by scanning the QR code at the university security gate.
              </p>
              <p className="text-[10px] text-[#8C7E6F] mt-1">
                Security Policy: Valid for single entry & exit only. Tampering with this certificate is punishable under university disciplinary regulations.
              </p>
            </div>
          </div>

          <div className="text-center sm:text-right">
            <div className="inline-block p-2 border-2 border-dashed border-[#C5A059] rounded-lg bg-[#FAF8F5]">
              <span className="text-[10px] font-bold text-[#4A151B] uppercase block">
                DSU Security Gate Clearance
              </span>
              <span className="text-[9px] text-[#786C5E] block mt-0.5">
                {outpass.exitRecord ? `Exited: ${new Date(outpass.exitRecord.exitTimestamp).toLocaleString('en-IN')}` : 'Status: Ready for Gate Scan'}
              </span>
              {outpass.returnRecord && (
                <span className="text-[9px] text-teal-800 font-bold block mt-0.5">
                  Returned: {new Date(outpass.returnRecord.returnTimestamp).toLocaleString('en-IN')}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

