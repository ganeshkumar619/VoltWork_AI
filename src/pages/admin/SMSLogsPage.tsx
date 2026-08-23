import React, { useState, useEffect } from 'react';
import { MessageSquare, Search, CheckCircle2, AlertCircle, Phone, Clock, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../../lib/api.ts';
import { formatCurrency, formatDateTime } from '../../lib/formatters.ts';
import type { SMSLog } from '../../types/index.ts';

export const SMSLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<SMSLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/api/sms/logs');
      setLogs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load SMS logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filtered = logs.filter((l) => {
    const q = searchQuery.toLowerCase();
    return (
      l.jobId.toLowerCase().includes(q) ||
      l.customerName.toLowerCase().includes(q) ||
      l.phoneNumber.includes(q) ||
      l.messageContent.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Customer SMS Dispatch Logs</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Carrier delivery audit of all Admin-authorized billing SMS messages
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search logs by Job ID, customer name, mobile number..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-500"
        />
      </div>

      {/* Logs Table */}
      <div className="rounded-2xl bg-zinc-900/80 border border-zinc-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950/60 text-zinc-400 font-medium">
                <th className="py-3.5 px-4">Job ID</th>
                <th className="py-3.5 px-4">Recipient</th>
                <th className="py-3.5 px-4">Mobile Number</th>
                <th className="py-3.5 px-4">Message Content</th>
                <th className="py-3.5 px-4 text-right">Approved Amount</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4">Sent At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-zinc-500">
                    No SMS logs in database yet.
                  </td>
                </tr>
              ) : (
                filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-zinc-800/40 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-cyan-400">{log.jobId}</td>
                    <td className="py-3.5 px-4 font-semibold text-white">{log.customerName}</td>
                    <td className="py-3.5 px-4 font-mono text-zinc-300">{log.phoneNumber}</td>
                    <td className="py-3.5 px-4 text-zinc-300 max-w-sm">
                      <p className="line-clamp-2 leading-relaxed bg-zinc-950 p-2 rounded-lg border border-zinc-800">
                        {log.messageContent}
                      </p>
                      {log.providerResponse && (
                        <span className="text-[10px] text-zinc-500 block mt-1 font-mono">
                          {log.providerResponse}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-400 text-sm">
                      {formatCurrency(log.finalAmount)}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 justify-center w-max mx-auto">
                        <CheckCircle2 className="w-3 h-3" />
                        {log.smsStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-zinc-400 text-[11px] whitespace-nowrap">
                      {formatDateTime(log.sentAt)}
                      <span className="text-[10px] text-zinc-500 block">by {log.sentByName}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
