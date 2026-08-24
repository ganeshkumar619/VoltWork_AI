import React, { useState, useEffect } from 'react';
import { Clock, Search, Calendar, FileText, CheckCircle2, DollarSign } from 'lucide-react';
import { apiRequest } from '../../lib/api.ts';
import { formatCurrency, formatDate, formatDateTime } from '../../lib/formatters.ts';
import { StatusBadge } from '../../components/StatusBadge.tsx';
import type { Job } from '../../types/index.ts';

interface CustomerHistoryPageProps {
  onSelectJob: (jobId: string) => void;
}

export const CustomerHistoryPage: React.FC<CustomerHistoryPageProps> = ({ onSelectJob }) => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    apiRequest('/api/jobs').then((data) => {
      setJobs(Array.isArray(data) ? data : []);
      setLoading(false);
    });
  }, []);

  const completed = jobs.filter((j) => ['PAID', 'CLOSED', 'COMPLETED', 'ADMIN_VERIFIED'].includes(j.status));

  const filtered = completed.filter((j) => {
    const q = searchQuery.toLowerCase();
    const desc = (j.description || (j as any).problemDescription || '').toLowerCase();
    return (
      j.id.toLowerCase().includes(q) ||
      j.category.toLowerCase().includes(q) ||
      desc.includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-white">Electrical Service & Repair History</h1>
        <p className="text-xs text-zinc-400 mt-1">
          Permanent digital record of all past electrical maintenance, technician notes, and invoices
        </p>
      </div>

      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="p-12 rounded-3xl bg-zinc-900/60 border border-zinc-800 text-center text-xs text-zinc-500">
            No completed service records found.
          </div>
        ) : (
          filtered.map((job) => (
            <div
              key={job.id}
              onClick={() => onSelectJob(job.id)}
              className="p-5 rounded-2xl bg-zinc-900/90 border border-zinc-800 hover:border-cyan-500/40 cursor-pointer transition space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-cyan-400 text-sm">{job.id}</span>
                  <StatusBadge status={job.status} size="sm" />
                </div>
                <span className="text-xs text-zinc-500">{formatDateTime(job.createdAt)}</span>
              </div>

              <div>
                <h3 className="text-base font-bold text-white">{job.category}</h3>
                <p className="text-xs text-zinc-300 mt-1">
                  "{job.description || (job as any).problemDescription || 'Electrical service'}"
                </p>
              </div>

              {job.workerNotes && (
                <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-300">
                  <span className="text-zinc-500 block text-[11px] mb-0.5">Technician Resolution:</span>
                  {job.workerNotes}
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80 text-xs">
                <span className="text-zinc-400">
                  Technician: <strong className="text-zinc-200">{job.assignedWorkerName || '—'}</strong>
                </span>
                <span className="font-mono font-bold text-emerald-400 text-sm">
                  {formatCurrency(job.finalAmount || 0)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
