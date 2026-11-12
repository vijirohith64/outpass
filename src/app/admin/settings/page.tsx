'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Settings,
  ArrowLeft,
  Save,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Bell,
  Calendar,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';

export default function AdminSettingsPage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [settings, setSettings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Editable form fields
  const [approvalFlow, setApprovalFlow] = useState('STUDENT -> MENTOR -> HOD -> ASSISTANT_DIRECTOR -> WARDEN -> WATCHMAN_GATE');
  const [maxDays, setMaxDays] = useState('7');
  const [curfewTime, setCurfewTime] = useState('20:30');
  const [parentConsentRequired, setParentConsentRequired] = useState('true');
  const [emergencyAlerts, setEmergencyAlerts] = useState('true');
  const [savedNotice, setSavedNotice] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const router = useRouter();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [uRes, sRes] = await Promise.all([
        fetch('/api/auth/me'),
        fetch('/api/admin/settings'),
      ]);

      if (uRes.ok) {
        const uData = await uRes.json();
        setCurrentUser(uData.user);
        if (uData.user?.role !== 'SUPER_ADMIN') {
          router.push('/login');
          return;
        }
      }

      if (sRes.ok) {
        const data = await sRes.json();
        const list = data.settings || [];
        setSettings(list);

        const flow = list.find((s: any) => s.key === 'APPROVAL_FLOW')?.value;
        const days = list.find((s: any) => s.key === 'MAX_OUTPASS_DURATION_DAYS')?.value;
        const curfew = list.find((s: any) => s.key === 'HOSTEL_CURFEW_TIME')?.value;
        const parent = list.find((s: any) => s.key === 'REQUIRE_PARENT_CONSENT_FOR_WEEKEND')?.value;
        const alerts = list.find((s: any) => s.key === 'EMERGENCY_ALERTS_ENABLED')?.value;

        if (flow) setApprovalFlow(flow);
        if (days) setMaxDays(days);
        if (curfew) setCurfewTime(curfew);
        if (parent) setParentConsentRequired(parent);
        if (alerts) setEmergencyAlerts(alerts);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      setSavedNotice(false);

      const toSave = [
        { key: 'APPROVAL_FLOW', value: approvalFlow, description: 'Mandatory sequential approval pipeline' },
        { key: 'MAX_OUTPASS_DURATION_DAYS', value: maxDays, description: 'Maximum allowable outpass duration' },
        { key: 'HOSTEL_CURFEW_TIME', value: curfewTime, description: 'Standard campus reporting curfew' },
        { key: 'REQUIRE_PARENT_CONSENT_FOR_WEEKEND', value: parentConsentRequired, description: 'Mandatory parent call verification' },
        { key: 'EMERGENCY_ALERTS_ENABLED', value: emergencyAlerts, description: 'Broadcast alert on overdue returns' },
      ];

      for (const item of toSave) {
        await fetch('/api/admin/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item),
        });
      }

      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } catch (err) {
      alert('Error saving system settings');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
      <Navbar user={currentUser} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar user={currentUser} />

        <main className="flex-1 p-4 sm:p-8 space-y-8 overflow-y-auto">
          <div>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A151B] hover:text-[#C5A059] transition mb-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Admin Console
            </Link>
            <h1 className="text-xl sm:text-2xl font-serif font-black text-[#4A151B]">
              System Rules & University Governance Settings
            </h1>
            <p className="text-xs text-[#6B5E51]">
              Configure workflow stages, curfew limits, weekend travel rules and automated alert policies
            </p>
          </div>

          {savedNotice && (
            <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-xl flex items-center gap-2 text-xs text-emerald-800 font-bold animate-in fade-in">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              University system rules updated and active across all dashboards!
            </div>
          )}

          <form onSubmit={handleSaveSettings} className="space-y-6">
            {/* Approval Pipeline */}
            <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-serif font-bold text-[#4A151B] uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#C5A059]" />
                Approval Workflow Pipeline
              </h3>
              <p className="text-xs text-[#6B5E51]">
                Official university 5-stage sequential approval logic:
              </p>

              <div className="p-4 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD] text-xs font-mono font-bold text-[#4A151B]">
                {approvalFlow}
              </div>
            </div>

            {/* Timing Rules */}
            <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-serif font-bold text-[#4A151B] uppercase tracking-wider flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#C5A059]" />
                Outpass Timing & Curfew Rules
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#4A151B] block mb-1">
                    Maximum Outpass Duration (Days)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={maxDays}
                    onChange={(e) => setMaxDays(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl"
                  />
                  <span className="text-[10px] text-[#8C7E6F] mt-1 block">
                    Travel exceeding this limit requires special syndicate sanction.
                  </span>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#4A151B] block mb-1">
                    Hostel Reporting Curfew Time
                  </label>
                  <input
                    type="time"
                    value={curfewTime}
                    onChange={(e) => setCurfewTime(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl"
                  />
                  <span className="text-[10px] text-[#8C7E6F] mt-1 block">
                    Returns past this time are flagged as OVERDUE in watchman logs.
                  </span>
                </div>
              </div>
            </div>

            {/* Permissions & Alerts */}
            <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-serif font-bold text-[#4A151B] uppercase tracking-wider flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#C5A059]" />
                Compliance & Notification Policies
              </h3>

              <div className="space-y-3">
                <label className="flex items-start gap-3 p-3 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={parentConsentRequired === 'true'}
                    onChange={(e) => setParentConsentRequired(e.target.checked ? 'true' : 'false')}
                    className="mt-1 rounded text-[#4A151B] focus:ring-[#C5A059]"
                  />
                  <div>
                    <span className="text-xs font-bold text-[#4A151B] block">
                      Enforce Mandatory Parent Phone Verification
                    </span>
                    <span className="text-[11px] text-[#6B5E51]">
                      Mentors must confirm telephonic contact with registered parent/guardian prior to approval.
                    </span>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-3 bg-[#FAF8F5] rounded-xl border border-[#EBE0CD] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={emergencyAlerts === 'true'}
                    onChange={(e) => setEmergencyAlerts(e.target.checked ? 'true' : 'false')}
                    className="mt-1 rounded text-[#4A151B] focus:ring-[#C5A059]"
                  />
                  <div>
                    <span className="text-xs font-bold text-[#4A151B] block">
                      Automated Security Overdue Alerts
                    </span>
                    <span className="text-[11px] text-[#6B5E51]">
                      Dispatch immediate in-app broadcast alerts to Warden and Chief Security Officer if student is overdue past curfew.
                    </span>
                  </div>
                </label>
              </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="px-8 py-3 bg-[#4A151B] hover:bg-[#360E13] text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-2"
              >
                <Save className="w-4 h-4 text-[#D4AF37]" />
                {isSaving ? 'Saving Changes...' : 'Save University Settings'}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}

