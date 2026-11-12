'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import {
  Camera,
  X,
  CheckCircle2,
  AlertTriangle,
  LogOut,
  LogIn,
  Search,
  RefreshCw,
  ShieldCheck,
  ShieldAlert,
} from 'lucide-react';
import StatusBadge from './StatusBadge';

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onActionComplete?: () => void;
  prefillCode?: string;
}

export default function QRScannerModal({
  isOpen,
  onClose,
  onActionComplete,
  prefillCode = '',
}: QRScannerModalProps) {
  const [manualCode, setManualCode] = useState(prefillCode);
  const [isScanning, setIsScanning] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [scanResult, setScanResult] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [remarks, setRemarks] = useState('');
  const [actionProcessing, setActionProcessing] = useState(false);

  const html5QrCodeRef = useRef<any>(null);

  useEffect(() => {
    if (prefillCode) {
      setManualCode(prefillCode);
      verifyCode(prefillCode);
    }
  }, [prefillCode]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      setErrorMsg(null);
      setIsScanning(true);

      const { Html5Qrcode } = await import('html5-qrcode');

      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode('qr-reader-container');
      }

      await html5QrCodeRef.current.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText: string) => {
          stopCamera();
          verifyCode(decodedText);
        },
        () => {
          // Frame error ignored
        }
      );
    } catch (err: any) {
      console.error('Camera start error:', err);
      setErrorMsg('Could not access camera. Please enter Outpass Token or ID manually below.');
      setIsScanning(false);
    }
  };

  const stopCamera = async () => {
    if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
      try {
        await html5QrCodeRef.current.stop();
      } catch (e) {
        console.error('Error stopping camera', e);
      }
    }
    setIsScanning(false);
  };

  const verifyCode = async (codeToVerify: string) => {
    if (!codeToVerify || !codeToVerify.trim()) return;

    try {
      setIsLoading(true);
      setErrorMsg(null);
      setScanResult(null);

      const res = await fetch('/api/gate/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawPayload: codeToVerify.trim() }),
      });

      const data = await res.json();

      if (!res.ok || !data.valid) {
        setErrorMsg(data.error || 'Invalid or unverified outpass QR code');
      } else {
        setScanResult(data);
      }
    } catch (err: any) {
      setErrorMsg('Failed to communicate with gate verification server.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAllowExit = async () => {
    if (!scanResult?.outpass?.id) return;

    try {
      setActionProcessing(true);
      const res = await fetch('/api/gate/exit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          outpassId: scanResult.outpass.id,
          remarks: remarks.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Failed to record exit');
      } else {
        alert('Campus exit successfully recorded! Status updated to OUTSIDE CAMPUS.');
        onActionComplete?.();
        onClose();
      }
    } catch (err) {
      alert('Error recording campus exit');
    } finally {
      setActionProcessing(false);
    }
  };

  const handleMarkReturned = async () => {
    if (!scanResult?.outpass?.id) return;

    try {
      setActionProcessing(true);
      const res = await fetch('/api/gate/return', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          outpassId: scanResult.outpass.id,
          remarks: remarks.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Failed to mark return');
      } else {
        alert('Student successfully marked as RETURNED to campus!');
        onActionComplete?.();
        onClose();
      }
    } catch (err) {
      alert('Error recording return');
    } finally {
      setActionProcessing(false);
    }
  };

  if (!isOpen) return null;

  const outpass = scanResult?.outpass;
  const student = outpass?.student;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border-4 border-[#C5A059] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="bg-[#4A151B] text-white px-6 py-4 flex items-center justify-between border-b-2 border-[#C5A059]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#5C1D24] text-[#D4AF37]">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-serif font-bold text-white">
                DSU Gate Security QR Scanner
              </h3>
              <p className="text-xs text-[#EBDBB8]">
                Real-time Database Live Verification
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-[#5C1D24] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Scanner view & Manual Input */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="text-xs font-bold text-[#4A151B] uppercase tracking-wider block mb-1">
                Scan via Camera or Enter Code / ID:
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Scan QR or enter Outpass ID e.g. DSU-OP-2026-0001"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && verifyCode(manualCode)}
                  className="flex-1 px-3 py-2 text-sm border border-[#DEC48E] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                />
                <button
                  onClick={() => verifyCode(manualCode)}
                  disabled={isLoading}
                  className="px-4 py-2 bg-[#4A151B] text-white rounded-lg text-xs font-bold hover:bg-[#360E13] transition flex items-center gap-1.5"
                >
                  {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  Verify
                </button>
              </div>
            </div>

            <div className="sm:self-end">
              {!isScanning ? (
                <button
                  onClick={startCamera}
                  className="w-full sm:w-auto px-4 py-2 bg-[#FAF6F0] text-[#4A151B] border border-[#C5A059] rounded-lg text-xs font-bold hover:bg-[#F5EDDC] transition flex items-center justify-center gap-2"
                >
                  <Camera className="w-4 h-4 text-[#C5A059]" />
                  Open Camera Scanner
                </button>
              ) : (
                <button
                  onClick={stopCamera}
                  className="w-full sm:w-auto px-4 py-2 bg-red-100 text-red-800 border border-red-300 rounded-lg text-xs font-bold hover:bg-red-200 transition"
                >
                  Stop Camera
                </button>
              )}
            </div>
          </div>

          {/* Quick preset buttons for instant testing */}
          <div className="bg-[#FAF8F5] p-3 rounded-lg border border-[#EBE0CD]">
            <span className="text-[10px] font-bold text-[#8C7E6F] uppercase tracking-wider block mb-1.5">
              Quick Test Outpasses:
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setManualCode('DSU-OP-2026-0001');
                  verifyCode('DSU-OP-2026-0001');
                }}
                className="px-2.5 py-1 bg-white hover:bg-[#F5EDDC] border border-[#C5A059] rounded text-[11px] font-semibold text-[#4A151B]"
              >
                1. DSU-OP-2026-0001 (Regular - Ready for Exit)
              </button>
              <button
                type="button"
                onClick={() => {
                  setManualCode('DSU-DP-2026-0001');
                  verifyCode('DSU-DP-2026-0001');
                }}
                className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded text-[11px] font-semibold text-amber-900"
              >
                ☀️ DSU-DP-2026-0001 (Day Pass)
              </button>
              <button
                type="button"
                onClick={() => {
                  setManualCode('DSU-OP-2026-0002');
                  verifyCode('DSU-OP-2026-0002');
                }}
                className="px-2.5 py-1 bg-white hover:bg-[#F5EDDC] border border-[#C5A059] rounded text-[11px] font-semibold text-[#4A151B]"
              >
                2. DSU-OP-2026-0002 (Outside Campus)
              </button>
              <button
                type="button"
                onClick={() => {
                  setManualCode('DSU-OP-2026-0007');
                  verifyCode('DSU-OP-2026-0007');
                }}
                className="px-2.5 py-1 bg-white hover:bg-[#F5EDDC] border border-[#C5A059] rounded text-[11px] font-semibold text-[#4A151B]"
              >
                3. DSU-OP-2026-0007 (Already Returned)
              </button>
            </div>
          </div>

          {/* Camera Viewport Container */}
          <div
            id="qr-reader-container"
            className={`${isScanning ? 'block' : 'hidden'} w-full max-w-sm mx-auto rounded-xl overflow-hidden border-2 border-[#C5A059]`}
          />

          {/* Error Message */}
          {errorMsg && (
            <div className="p-4 bg-rose-50 border border-rose-300 rounded-xl flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-rose-900">Verification Alert</h4>
                <p className="text-xs text-rose-800 mt-0.5">{errorMsg}</p>
              </div>
            </div>
          )}

          {/* Scanned Outpass Result */}
          {scanResult && outpass && (
            <div className="bg-[#FAF8F5] border-2 border-[#C5A059] rounded-xl p-5 space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between pb-3 border-b border-[#EBE0CD] flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <span className="text-sm font-bold text-[#4A151B] font-mono">
                    {outpass.requestNumber}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    outpass.category === 'DAY_PASS'
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : 'bg-[#F5EDDC] text-[#4A151B] border border-[#C5A059]'
                  }`}>
                    {outpass.category === 'DAY_PASS' ? '☀️ Day Pass' : '🌙 Regular Outpass'}
                  </span>
                </div>
                <StatusBadge status={outpass.status} />
              </div>

              {/* Status Message notice */}
              <div
                className={`p-3 rounded-lg text-xs font-semibold ${
                  scanResult.canExit
                    ? 'bg-emerald-50 text-emerald-900 border border-emerald-300'
                    : scanResult.canReturn
                    ? scanResult.isOverdue
                      ? 'bg-red-50 text-red-900 border border-red-300'
                      : 'bg-blue-50 text-blue-900 border border-blue-300'
                    : 'bg-amber-50 text-amber-900 border border-amber-300'
                }`}
              >
                {scanResult.statusMessage}
              </div>

              {/* Student info grid */}
              <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start bg-white p-4 rounded-xl border border-[#EBE0CD]">
                <div className="relative w-24 h-28 rounded-lg overflow-hidden border border-[#C5A059] shrink-0 bg-[#FAF6F0]">
                  <Image
                    src={student?.photoUrl || '/images/default-avatar.svg'}
                    alt="Student"
                    fill
                    className="object-cover"
                  />
                </div>

                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] text-[#8C7E6F] uppercase font-bold">Student Name</span>
                    <p className="font-bold text-[#4A151B]">{student?.user?.name}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#8C7E6F] uppercase font-bold">Register Number</span>
                    <p className="font-mono font-bold text-[#4A151B]">{student?.registerNumber}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#8C7E6F] uppercase font-bold">Department</span>
                    <p className="font-semibold text-[#2D1810]">{student?.department?.code} - {student?.year}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#8C7E6F] uppercase font-bold">Hostel & Room</span>
                    <p className="font-semibold text-[#2D1810]">{student?.hostel?.name} (Room {student?.roomNumber})</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#8C7E6F] uppercase font-bold">Reason & Destination</span>
                    <p className="font-semibold text-[#4A151B]">{outpass.reason} ({outpass.destination})</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#8C7E6F] uppercase font-bold">Scheduled Return</span>
                    <p className="font-semibold text-[#4A151B]">{outpass.returnDate} at {outpass.returnTime}</p>
                  </div>
                </div>
              </div>

              {/* Watchman remarks */}
              <div>
                <label className="text-xs font-bold text-[#4A151B] block mb-1">
                  Gate Remarks / Luggage Inspection Note:
                </label>
                <input
                  type="text"
                  placeholder="Optional gate notes (e.g. verified student physical ID card, luggage checked)"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C5A059] bg-white"
                />
              </div>

              {/* ACTION BUTTONS: GREEN ALLOW EXIT & BLUE MARK AS RETURNED */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                {scanResult.canExit && (
                  <button
                    onClick={handleAllowExit}
                    disabled={actionProcessing}
                    className="flex-1 py-3 px-6 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-lg transition transform hover:-translate-y-0.5"
                  >
                    <LogOut className="w-5 h-5" />
                    {actionProcessing ? 'Recording Exit...' : 'GREEN BUTTON: ALLOW EXIT'}
                  </button>
                )}

                {scanResult.canReturn && (
                  <button
                    onClick={handleMarkReturned}
                    disabled={actionProcessing}
                    className="flex-1 py-3 px-6 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-lg transition transform hover:-translate-y-0.5"
                  >
                    <LogIn className="w-5 h-5" />
                    {actionProcessing ? 'Recording Return...' : 'BLUE BUTTON: MARK AS RETURNED'}
                  </button>
                )}

                {!scanResult.canExit && !scanResult.canReturn && (
                  <div className="w-full text-center p-3 bg-gray-100 text-gray-700 rounded-xl text-xs font-semibold">
                    No gate actions available for this outpass in status: {outpass.status}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

