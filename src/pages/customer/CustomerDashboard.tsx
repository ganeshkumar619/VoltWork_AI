import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  PlusCircle,
  Clock,
  CheckCircle2,
  DollarSign,
  Phone,
  ArrowRight,
  Zap,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { apiRequest } from '../../lib/api.ts';
import { StatusBadge, PriorityBadge } from '../../components/StatusBadge.tsx';
import { formatCurrency, formatDateTime } from '../../lib/formatters.ts';
import { useAuth } from '../../lib/auth.tsx';
import { useI18n } from '../../lib/i18n.tsx';
import type { Job } from '../../types/index.ts';

interface CustomerDashboardProps {
  onSelectJob: (jobId: string) => void;
  onNavigate: (tab: string) => void;
}

export const CustomerDashboard: React.FC<CustomerDashboardProps> = ({ onSelectJob, onNavigate }) => {
  const { user, customerProfile } = useAuth();
  const { t } = useI18n();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/api/jobs');
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load customer jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const activeJobs = jobs.filter((j) =>
    ['REQUESTED', 'AI_ANALYSIS', 'ASSIGNED', 'ACCEPTED', 'ON_THE_WAY', 'REACHED', 'WORK_STARTED', 'COMPLETED', 'WAITING_FOR_ADMIN_VERIFICATION', 'ADMIN_VERIFIED', 'PAYMENT_PENDING'].includes(j.status)
  );

  const pastJobs = jobs.filter((j) => ['PAID', 'CLOSED'].includes(j.status));

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-zinc-900 via-zinc-900 to-cyan-950/40 border border-zinc-800 shadow-xl">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold mb-2">
            <Zap className="w-3.5 h-3.5" />
            <span>VoltWork Customer Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Welcome, {user?.name || 'Customer'}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Certified electricians on demand, AI diagnostic safety analysis, and live GPS dispatch
          </p>
        </div>

        <button
          onClick={() => onNavigate('new_request')}
          className="px-5 py-3 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 text-xs font-black shadow-xl shadow-cyan-500/25 transition flex items-center gap-2 transform hover:-translate-y-0.5"
        >
          <PlusCircle className="w-4 h-4" />
          Book Electrical Service
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800">
          <span className="text-xs font-semibold text-zinc-400">Active Requests</span>
          <p className="text-2xl font-black text-cyan-400 font-mono mt-1">{activeJobs.length}</p>
          <span className="text-[11px] text-zinc-500 mt-1 block">In dispatch or in-service</span>
        </div>

        <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800">
          <span className="text-xs font-semibold text-zinc-400">Past Completed Repairs</span>
          <p className="text-2xl font-black text-emerald-400 font-mono mt-1">{pastJobs.length}</p>
          <span className="text-[11px] text-zinc-500 mt-1 block">Fully verified and closed</span>
        </div>

        <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800">
          <span className="text-xs font-semibold text-zinc-400">Total Spent</span>
          <p className="text-2xl font-black text-purple-400 font-mono mt-1">
            {formatCurrency(customerProfile?.totalSpent || 0)}
          </p>
          <span className="text-[11px] text-zinc-500 mt-1 block">All registered jobs</span>
        </div>
      </div>

      {/* Active Service Requests */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400" />
            Active Service Requests ({activeJobs.length})
          </h2>
        </div>

        {activeJobs.length === 0 ? (
          <div className="p-8 rounded-2xl bg-zinc-900/40 border border-zinc-800 text-center text-xs text-zinc-500">
            <p>You have no active electrical service requests right now.</p>
            <button
              onClick={() => onNavigate('new_request')}
              className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 font-semibold border border-cyan-500/30 transition"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Book a Service Now
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeJobs.map((job) => (
              <div
                key={job.id}
                onClick={() => onSelectJob(job.id)}
                className="p-5 rounded-2xl bg-zinc-900/90 border border-zinc-800 hover:border-cyan-500/40 cursor-pointer transition space-y-4 shadow-lg group"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[11px] font-mono font-bold text-cyan-400">{job.id}</span>
                    <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition">
                      {job.category}
                    </h3>
                  </div>
                  <StatusBadge status={job.status} size="sm" />
                </div>

                <p className="text-xs text-zinc-300 line-clamp-2">
                  "{job.description || (job as any).problemDescription || 'Electrical service requested'}"
                </p>

                {/* Assigned Electrician Pill if assigned */}
                <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800/80 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-cyan-500/20 flex items-center justify-center text-cyan-300 font-bold text-xs">
                      ⚡
                    </div>
                    <div>
                      <span className="text-zinc-400 block text-[10px]">Assigned Electrician:</span>
                      <span className="font-semibold text-white">
                        {job.assignedWorkerName || 'Assigning certified technician...'}
                      </span>
                    </div>
                  </div>

                  {job.finalAmount ? (
                    <div className="text-right">
                      <span className="text-[10px] text-zinc-500 block">Approved Bill</span>
                      <span className="font-mono font-bold text-emerald-400">{formatCurrency(job.finalAmount)}</span>
                    </div>
                  ) : null}
                </div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-zinc-800/60">
                  <span className="text-zinc-500">{formatDateTime(job.createdAt)}</span>
                  <span className="text-cyan-400 font-semibold flex items-center gap-1 group-hover:translate-x-0.5 transition">
                    View Live Tracker & Bill
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Past Completed Jobs */}
      {pastJobs.length > 0 && (
        <div className="space-y-4 pt-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-purple-400" />
              Completed Service History ({pastJobs.length})
            </h2>
            <button
              onClick={() => onNavigate('history')}
              className="text-xs text-cyan-400 hover:underline font-semibold"
            >
              View Full History
            </button>
          </div>

          <div className="rounded-2xl bg-zinc-900/80 border border-zinc-800 overflow-hidden">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-400 font-medium">
                  <th className="py-3 px-4">Job ID</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Technician</th>
                  <th className="py-3 px-4 text-right">Amount Paid</th>
                  <th className="py-3 px-4 text-center">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/50">
                {pastJobs.map((job) => (
                  <tr
                    key={job.id}
                    onClick={() => onSelectJob(job.id)}
                    className="hover:bg-zinc-800/40 cursor-pointer transition"
                  >
                    <td className="py-3 px-4 font-mono font-bold text-cyan-400">{job.id}</td>
                    <td className="py-3 px-4 font-semibold text-white">{job.category}</td>
                    <td className="py-3 px-4 text-zinc-400">{formatDateTime(job.createdAt)}</td>
                    <td className="py-3 px-4 text-zinc-300">{job.assignedWorkerName || '—'}</td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400">
                      {formatCurrency(job.finalAmount)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        PAID ✓
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
