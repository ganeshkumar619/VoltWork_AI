import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  Search,
  Filter,
  Plus,
  ArrowUpDown,
  Zap,
  Phone,
  MapPin,
  Clock,
  UserCheck,
  RefreshCw,
} from 'lucide-react';
import { apiRequest } from '../../lib/api.ts';
import { StatusBadge, PriorityBadge } from '../../components/StatusBadge.tsx';
import { formatCurrency, formatDateTime } from '../../lib/formatters.ts';
import type { Job, JobStatus, JobPriority } from '../../types/index.ts';
import { useI18n } from '../../lib/i18n.tsx';

interface JobsManagementProps {
  onSelectJob: (jobId: string) => void;
}

export const JobsManagement: React.FC<JobsManagementProps> = ({ onSelectJob }) => {
  const { t } = useI18n();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/api/jobs');
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const filteredJobs = jobs.filter((job) => {
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      job.id.toLowerCase().includes(q) ||
      job.customerName.toLowerCase().includes(q) ||
      job.customerPhone.includes(q) ||
      job.address.toLowerCase().includes(q) ||
      job.category.toLowerCase().includes(q) ||
      (job.assignedWorkerName && job.assignedWorkerName.toLowerCase().includes(q));

    if (!matchesQuery) return false;

    if (statusFilter !== 'all') {
      if (statusFilter === 'pending') {
        if (!['REQUESTED', 'AI_ANALYSIS', 'ASSIGNED'].includes(job.status)) return false;
      } else if (statusFilter === 'active') {
        if (!['ACCEPTED', 'ON_THE_WAY', 'REACHED', 'WORK_STARTED'].includes(job.status)) return false;
      } else if (statusFilter === 'review') {
        if (!['COMPLETED', 'WAITING_FOR_ADMIN_VERIFICATION'].includes(job.status)) return false;
      } else if (statusFilter === 'closed') {
        if (!['ADMIN_VERIFIED', 'PAYMENT_PENDING', 'PAID', 'CLOSED'].includes(job.status)) return false;
      } else if (job.status !== statusFilter) {
        return false;
      }
    }

    if (priorityFilter !== 'all' && job.priority !== priorityFilter) {
      return false;
    }

    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Electrical Jobs & Service Requests</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Dispatch, track, verify, and bill all client electrical service operations
          </p>
        </div>

        <button
          onClick={fetchJobs}
          disabled={loading}
          className="p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 transition"
          title="Refresh"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Job ID, customer, mobile, technician, category..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 focus:outline-none focus:border-cyan-500"
            >
              <option value="all">All Priorities</option>
              <option value="emergency">⚡ Emergency</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          {[
            { id: 'all', label: 'All Jobs' },
            { id: 'pending', label: 'Pending Dispatch' },
            { id: 'active', label: 'Active on Field' },
            { id: 'review', label: 'Needs Verification' },
            { id: 'closed', label: 'Verified & Paid' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition ${
                statusFilter === tab.id
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'bg-zinc-950 text-zinc-400 hover:text-zinc-200 border border-zinc-800/80'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Jobs Table */}
      <div className="rounded-2xl bg-zinc-900/80 border border-zinc-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950/60 text-zinc-400 font-medium">
                <th className="py-3.5 px-4">Job ID</th>
                <th className="py-3.5 px-4">Customer & Location</th>
                <th className="py-3.5 px-4">Service Category</th>
                <th className="py-3.5 px-4">Priority</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Technician</th>
                <th className="py-3.5 px-4 text-right">Final Bill</th>
                <th className="py-3.5 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {filteredJobs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-zinc-500">
                    No matching service jobs found.
                  </td>
                </tr>
              ) : (
                filteredJobs.map((job) => (
                  <tr
                    key={job.id}
                    onClick={() => onSelectJob(job.id)}
                    className="hover:bg-zinc-800/40 cursor-pointer transition"
                  >
                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold text-cyan-400">{job.id}</span>
                      <span className="text-[10px] text-zinc-500 block">{formatDateTime(job.createdAt)}</span>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-white">{job.customerName}</div>
                      <div className="text-[10px] text-zinc-400 flex items-center gap-1">
                        <Phone className="w-3 h-3 text-zinc-500" />
                        {job.customerPhone}
                      </div>
                      <div className="text-[10px] text-zinc-500 truncate max-w-[180px]">{job.address}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-medium text-zinc-200">{job.category}</span>
                      {job.aiAnalysis && (
                        <span className="text-[10px] text-cyan-400/80 block">AI Verified</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <PriorityBadge priority={job.priority} size="sm" />
                    </td>

                    <td className="py-3.5 px-4">
                      <StatusBadge status={job.status} size="sm" />
                    </td>

                    <td className="py-3.5 px-4">
                      {job.assignedWorkerName ? (
                        <div>
                          <span className="font-medium text-purple-300">{job.assignedWorkerName}</span>
                          <span className="text-[10px] text-zinc-500 block">{job.assignedWorkerPhone}</span>
                        </div>
                      ) : (
                        <span className="text-zinc-500 italic">Unassigned</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {job.finalAmount ? (
                        <span className="font-mono font-bold text-emerald-400">
                          {formatCurrency(job.finalAmount)}
                        </span>
                      ) : (
                        <span className="text-zinc-500 italic">Unverified</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectJob(job.id);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 font-semibold transition"
                      >
                        Inspect Dossier
                      </button>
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
