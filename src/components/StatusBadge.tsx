import React from 'react';
import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  LogOut,
  LogIn,
  ShieldCheck,
  Ban,
} from 'lucide-react';

interface StatusBadgeProps {
  status: string;
  className?: string;
  showIcon?: boolean;
}

export default function StatusBadge({ status, className = '', showIcon = true }: StatusBadgeProps) {
  let label = status.replace(/_/g, ' ');
  let colorStyles = 'bg-gray-100 text-gray-800 border-gray-300';
  let IconComponent = Clock;

  switch (status) {
    case 'PENDING_MENTOR':
      label = 'Pending Mentor';
      colorStyles = 'bg-amber-50 text-amber-900 border-amber-300';
      IconComponent = Clock;
      break;
    case 'PENDING_HOD':
      label = 'Pending HOD';
      colorStyles = 'bg-blue-50 text-blue-900 border-blue-300';
      IconComponent = Clock;
      break;
    case 'PENDING_AD':
      label = 'Pending AD';
      colorStyles = 'bg-purple-50 text-purple-900 border-purple-300';
      IconComponent = Clock;
      break;
    case 'PENDING_WARDEN':
      label = 'Pending Warden';
      colorStyles = 'bg-indigo-50 text-indigo-900 border-indigo-300';
      IconComponent = Clock;
      break;
    case 'READY_FOR_EXIT':
      label = 'Ready for Exit';
      colorStyles = 'bg-emerald-50 text-emerald-900 border-emerald-400 font-semibold';
      IconComponent = ShieldCheck;
      break;
    case 'OUTSIDE_CAMPUS':
      label = 'Outside Campus';
      colorStyles = 'bg-amber-100 text-amber-950 border-amber-500 font-semibold animate-pulse';
      IconComponent = LogOut;
      break;
    case 'RETURNED':
      label = 'Returned';
      colorStyles = 'bg-teal-50 text-teal-900 border-teal-300 font-medium';
      IconComponent = LogIn;
      break;
    case 'REJECTED':
      label = 'Rejected';
      colorStyles = 'bg-rose-50 text-rose-900 border-rose-300 font-semibold';
      IconComponent = XCircle;
      break;
    case 'CANCELLED':
      label = 'Cancelled';
      colorStyles = 'bg-slate-100 text-slate-700 border-slate-300';
      IconComponent = Ban;
      break;
    case 'APPROVED':
      label = 'Approved';
      colorStyles = 'bg-emerald-50 text-emerald-800 border-emerald-300';
      IconComponent = CheckCircle2;
      break;
    default:
      colorStyles = 'bg-amber-50 text-amber-900 border-amber-200';
      IconComponent = AlertCircle;
      break;
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${colorStyles} ${className}`}
    >
      {showIcon && <IconComponent className="w-3.5 h-3.5 shrink-0" />}
      <span className="capitalize">{label}</span>
    </span>
  );
}

