import React from 'react';
import {
  CheckCircle2,
  Clock,
  XCircle,
  ShieldCheck,
  LogOut,
  LogIn,
  Send,
  Building,
  UserCheck,
  Award,
  MinusCircle,
} from 'lucide-react';

interface Approval {
  stage: string;
  approverName: string;
  approverRole: string;
  status: string;
  remarks?: string | null;
  timestamp: string | Date;
}

interface OutpassData {
  category?: string;
  status: string;
  createdAt: string | Date;
  approvals?: Approval[];
  exitRecord?: { exitTimestamp: string | Date; exitGate?: string; watchmanName?: string } | null;
  returnRecord?: { returnTimestamp: string | Date; returnGate?: string; watchmanName?: string; isLate?: boolean; lateDurationMinutes?: number } | null;
  rejectionReason?: string | null;
  rejectedByRole?: string | null;
  rejectedByName?: string | null;
}

export default function ApprovalTracker({ outpass }: { outpass: OutpassData }) {
  const isDayPass = outpass.category === 'DAY_PASS';
  const approvals = outpass.approvals || [];

  const getStageApproval = (stage: string) => approvals.find((a) => a.stage === stage);

  const mentorApp = getStageApproval('MENTOR');
  const hodApp = getStageApproval('HOD');
  const adApp = getStageApproval('ASSISTANT_DIRECTOR');
  const wardenApp = getStageApproval('WARDEN');

  const isRejected = outpass.status === 'REJECTED';
  const isCancelled = outpass.status === 'CANCELLED';

  const stages = [
    {
      id: 'SUBMITTED',
      title: 'Submitted',
      roleTitle: 'Student Request',
      icon: Send,
      isCompleted: true,
      isNotRequired: false,
      time: new Date(outpass.createdAt).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      approver: 'Student Submitted',
    },
    {
      id: 'MENTOR',
      title: 'Mentor Approval',
      roleTitle: 'Faculty Mentor',
      icon: UserCheck,
      isCompleted: mentorApp?.status === 'APPROVED',
      isNotRequired: false,
      isCurrent: outpass.status === 'PENDING_MENTOR',
      isRejected: isRejected && outpass.rejectedByRole === 'MENTOR',
      time: mentorApp ? new Date(mentorApp.timestamp).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }) : undefined,
      approver: mentorApp?.approverName,
      remarks: mentorApp?.remarks,
    },
    {
      id: 'HOD',
      title: 'HOD Approval',
      roleTitle: isDayPass ? 'Not Required' : 'Department Head',
      icon: isDayPass ? MinusCircle : Building,
      isCompleted: !isDayPass && hodApp?.status === 'APPROVED',
      isNotRequired: isDayPass,
      isCurrent: !isDayPass && outpass.status === 'PENDING_HOD',
      isRejected: !isDayPass && isRejected && outpass.rejectedByRole === 'HOD',
      time: (!isDayPass && hodApp) ? new Date(hodApp.timestamp).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }) : undefined,
      approver: isDayPass ? 'Bypassed (Day Pass)' : hodApp?.approverName,
      remarks: isDayPass ? 'Not required for Day Pass' : hodApp?.remarks,
    },
    {
      id: 'AD',
      title: 'AD Sanction',
      roleTitle: isDayPass ? 'Not Required' : 'Assistant Director',
      icon: isDayPass ? MinusCircle : Award,
      isCompleted: !isDayPass && adApp?.status === 'APPROVED',
      isNotRequired: isDayPass,
      isCurrent: !isDayPass && outpass.status === 'PENDING_AD',
      isRejected: !isDayPass && isRejected && outpass.rejectedByRole === 'ASSISTANT_DIRECTOR',
      time: (!isDayPass && adApp) ? new Date(adApp.timestamp).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }) : undefined,
      approver: isDayPass ? 'Bypassed (Day Pass)' : adApp?.approverName,
      remarks: isDayPass ? 'Not required for Day Pass' : adApp?.remarks,
    },
    {
      id: 'WARDEN',
      title: 'Hostel Exit Verification',
      roleTitle: 'Hostel Warden',
      icon: ShieldCheck,
      isCompleted: wardenApp?.status === 'APPROVED',
      isNotRequired: false,
      isCurrent: outpass.status === 'PENDING_WARDEN',
      isRejected: isRejected && outpass.rejectedByRole === 'WARDEN',
      time: wardenApp ? new Date(wardenApp.timestamp).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }) : undefined,
      approver: wardenApp?.approverName,
      remarks: wardenApp?.remarks,
    },
    {
      id: 'GATE_EXIT',
      title: 'Main Gate Exit',
      roleTitle: 'Campus Watchman',
      icon: LogOut,
      isCompleted: Boolean(outpass.exitRecord) || outpass.status === 'OUTSIDE_CAMPUS' || outpass.status === 'RETURNED',
      isNotRequired: false,
      isCurrent: outpass.status === 'READY_FOR_EXIT',
      time: outpass.exitRecord?.exitTimestamp
        ? new Date(outpass.exitRecord.exitTimestamp).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })
        : undefined,
      approver: outpass.exitRecord?.watchmanName ? `${outpass.exitRecord.watchmanName} (${outpass.exitRecord.exitGate || 'Main Gate'})` : undefined,
    },
    {
      id: 'RETURN',
      title: 'Campus Return',
      roleTitle: 'Security Verification',
      icon: LogIn,
      isCompleted: outpass.status === 'RETURNED',
      isNotRequired: false,
      isCurrent: outpass.status === 'OUTSIDE_CAMPUS',
      time: outpass.returnRecord?.returnTimestamp
        ? new Date(outpass.returnRecord.returnTimestamp).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })
        : undefined,
      approver: outpass.returnRecord?.watchmanName ? `${outpass.returnRecord.watchmanName} (${outpass.returnRecord.returnGate || 'Main Gate'})` : undefined,
      remarks: outpass.returnRecord?.isLate ? `Returned late by ${outpass.returnRecord.lateDurationMinutes} mins` : undefined,
    },
  ];

  return (
    <div className="w-full bg-white rounded-xl p-6 border border-[#EBE0CD] shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-serif font-bold text-[#4A151B]">Approval & Movement Tracker</h3>
          <p className="text-xs text-[#6B5E51]">
            Official university sequential verification workflow
          </p>
        </div>
        {isRejected && (
          <span className="px-3 py-1 bg-red-100 text-red-800 text-xs font-semibold rounded-full border border-red-300">
            Workflow Halted: Rejected by {outpass.rejectedByRole}
          </span>
        )}
      </div>

      <div className="relative">
        {/* Horizontal connector line on medium/large screens */}
        <div className="hidden md:block absolute top-6 left-8 right-8 h-1 bg-[#F5EFE4] -z-0" />

        <div className="grid grid-cols-1 md:grid-cols-7 gap-4 relative z-10">
          {stages.map((stage, idx) => {
            const Icon = stage.icon;

            let circleBg = 'bg-[#F5EFE4] text-[#A89885] border-2 border-[#EBE0CD]';
            if (stage.isNotRequired) {
              circleBg = 'bg-[#F5EFE4] text-[#9E8E7D] border-2 border-dashed border-[#C5A059] opacity-75';
            } else if (stage.isCompleted) {
              circleBg = 'bg-emerald-600 text-white border-2 border-emerald-700 shadow-sm';
            } else if (stage.isRejected) {
              circleBg = 'bg-red-600 text-white border-2 border-red-700 shadow-sm';
            } else if (stage.isCurrent) {
              circleBg = 'bg-[#D4AF37] text-[#4A151B] border-2 border-[#4A151B] ring-4 ring-[#F5EDDC] animate-pulse';
            }

            return (
              <div key={stage.id} className="flex md:flex-col items-start md:items-center gap-3 md:text-center">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-all ${circleBg}`}
                >
                  {stage.isNotRequired ? (
                    <MinusCircle className="w-6 h-6 text-[#A89885]" />
                  ) : stage.isCompleted ? (
                    <CheckCircle2 className="w-6 h-6" />
                  ) : stage.isRejected ? (
                    <XCircle className="w-6 h-6" />
                  ) : stage.isCurrent ? (
                    <Clock className="w-6 h-6" />
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-1 md:justify-center">
                    <span className="text-[10px] font-bold text-[#C5A059] uppercase tracking-wider">
                      Step {idx + 1}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-[#4A151B] leading-tight">{stage.title}</h4>
                  {stage.isNotRequired ? (
                    <span className="inline-block mt-0.5 px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-semibold rounded-full border border-slate-200">
                      Not Required
                    </span>
                  ) : (
                    <p className="text-[11px] text-[#786C5E] mt-0.5">{stage.roleTitle}</p>
                  )}

                  {!stage.isNotRequired && stage.approver && (
                    <p className="text-[10px] text-emerald-800 font-medium mt-1 truncate max-w-[120px] md:mx-auto">
                      ✓ {stage.approver}
                    </p>
                  )}

                  {!stage.isNotRequired && stage.time && (
                    <p className="text-[10px] text-[#8C7E6F] mt-0.5">{stage.time}</p>
                  )}

                  {!stage.isNotRequired && stage.remarks && (
                    <div className="mt-1 p-1 bg-[#FDFBF7] rounded border border-[#EBDBB8] text-[9px] text-[#5C4D3C] italic max-w-[140px] md:mx-auto">
                      &quot;{stage.remarks}&quot;
                    </div>
                  )}

                  {stage.isCurrent && !stage.isCompleted && !stage.isRejected && !stage.isNotRequired && (
                    <span className="inline-block mt-1 px-1.5 py-0.5 bg-amber-100 text-amber-900 text-[9px] font-semibold rounded">
                      In Progress
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {outpass.rejectionReason && (
        <div className="mt-6 p-4 bg-rose-50 border border-rose-200 rounded-lg flex items-start gap-3">
          <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <h5 className="text-xs font-bold text-rose-900">Rejection Remarks by {outpass.rejectedByName || outpass.rejectedByRole}</h5>
            <p className="text-xs text-rose-800 mt-1">{outpass.rejectionReason}</p>
          </div>
        </div>
      )}
    </div>
  );
}
