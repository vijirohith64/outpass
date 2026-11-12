'use client';

import React, { useState } from 'react';
import {
  Search,
  Filter,
  ScrollText,
  Clock,
  Shield,
  ShieldAlert,
  User,
  CheckCircle2,
  XCircle,
  RefreshCw,
} from 'lucide-react';

export default function AuditLogsClient({ initialLogs }: { initialLogs: any[] }) {
  const [logs, setLogs] = useState(initialLogs);
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState('ALL');
  const [roleFilter, setRoleFilter] = useState('ALL');

  const filteredLogs = logs.filter((log) => {
    if (actionFilter !== 'ALL' && !log.action.includes(actionFilter)) return false;
    if (roleFilter !== 'ALL' && log.userRole !== roleFilter) return false;

    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const matchAction = log.action?.toLowerCase().includes(q);
      const matchUser = log.userName?.toLowerCase().includes(q);
      const matchDetails = log.details?.toLowerCase().includes(q);
      const matchEntity = log.entityId?.toLowerCase().includes(q);
      if (!matchAction && !matchUser && !matchDetails && !matchEntity) return false;
    }
    return true;
  });

  return (
    <div className="bg-white rounded-2xl border border-[#EBE0CD] p-6 shadow-sm space-y-6">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-[#F5EFE4] pb-4">
        <div className="relative w-full sm:w-72">
          <input
            type="text"
            placeholder="Search action, actor, or details..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs border border-[#DEC48E] rounded-lg focus:ring-2 focus:ring-[#C5A059]"
          />
          <Search className="w-3.5 h-3.5 text-[#A89885] absolute left-2.5 top-2.5" />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {/* Action Filter */}
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="px-3 py-1.5 text-xs border border-[#DEC48E] rounded-lg bg-white text-[#4A151B] font-medium"
          >
            <option value="ALL">All Actions</option>
            <option value="APPROVE">Approvals</option>
            <option value="REJECT">Rejections</option>
            <option value="OVERRIDE">Administrative Overrides</option>
            <option value="GATE">Gate Scan / Exit / Return</option>
            <option value="CREATE">Outpass Creation</option>
          </select>

          {/* Role Filter */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-1.5 text-xs border border-[#DEC48E] rounded-lg bg-white text-[#4A151B] font-medium"
          >
            <option value="ALL">All Roles</option>
            <option value="SUPER_ADMIN">Super Admin</option>
            <option value="MENTOR">Mentor</option>
            <option value="HOD">HOD</option>
            <option value="ASSISTANT_DIRECTOR">Assistant Director</option>
            <option value="WARDEN">Warden</option>
            <option value="WATCHMAN">Watchman</option>
            <option value="STUDENT">Student</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#FAF8F5] text-[#8C7E6F] uppercase text-[10px] font-bold border-b border-[#EBE0CD]">
            <tr>
              <th className="p-3">Timestamp</th>
              <th className="p-3">Actor & Role</th>
              <th className="p-3">Action Type</th>
              <th className="p-3">Target Entity</th>
              <th className="p-3">Transaction Details & Justification</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F5EFE4]">
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-xs text-[#8C7E6F]">
                  No audit log entries found matching criteria.
                </td>
              </tr>
            ) : (
              filteredLogs.map((log) => {
                const isOverride = log.action.includes('OVERRIDE');
                const isReject = log.action.includes('REJECT');
                const isApprove = log.action.includes('APPROVE');
                const isGate = log.action.includes('GATE');

                return (
                  <tr key={log.id} className="hover:bg-[#FAF8F5] transition">
                    {/* Timestamp */}
                    <td className="p-3 text-[#5C4D3C] whitespace-nowrap font-mono text-[11px]">
                      {new Date(log.timestamp).toLocaleString('en-IN', {
                        dateStyle: 'short',
                        timeStyle: 'medium',
                      })}
                    </td>

                    {/* Actor */}
                    <td className="p-3">
                      <span className="font-bold text-[#4A151B] block">{log.userName || 'System'}</span>
                      <span className="text-[10px] text-[#8C7E6F] uppercase font-mono">
                        {log.userRole?.replace(/_/g, ' ') || 'SYSTEM'}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="p-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono ${
                          isOverride
                            ? 'bg-purple-100 text-purple-900 border border-purple-300'
                            : isReject
                            ? 'bg-rose-100 text-rose-900 border border-rose-300'
                            : isApprove
                            ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                            : isGate
                            ? 'bg-blue-100 text-blue-900 border border-blue-200'
                            : 'bg-slate-100 text-slate-800 border border-slate-200'
                        }`}
                      >
                        {log.action}
                      </span>
                    </td>

                    {/* Entity */}
                    <td className="p-3 font-mono text-[11px] text-[#4A151B]">
                      {log.entityType}: {log.entityId ? log.entityId.slice(0, 14) : '—'}
                    </td>

                    {/* Details */}
                    <td className="p-3 text-[#5C4D3C] max-w-md">
                      <p className="line-clamp-2">{log.details}</p>
                      {log.overrideReason && (
                        <p className="text-[10px] font-semibold text-purple-900 mt-0.5">
                          Reason: &quot;{log.overrideReason}&quot;
                        </p>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

