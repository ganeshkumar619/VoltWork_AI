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
  Trash2,
  RotateCcw,
  CheckSquare,
  Square,
  AlertTriangle,
  Eye,
  EyeOff,
  ShieldAlert,
} from 'lucide-react';
import { apiRequest } from '../../lib/api.ts';
import { StatusBadge, PriorityBadge } from '../../components/StatusBadge.tsx';
import { formatCurrency, formatDateTime, formatDate } from '../../lib/formatters.ts';
import { ConfirmDeleteModal, DeleteConfirmOptions } from '../../components/ConfirmDeleteModal.tsx';
import { useToast } from '../../components/ToastNotification.tsx';
import type { Job, JobStatus, JobPriority } from '../../types/index.ts';
import { useI18n } from '../../lib/i18n.tsx';

interface JobsManagementProps {
  onSelectJob: (jobId: string) => void;
}

export const JobsManagement: React.FC<JobsManagementProps> = ({ onSelectJob }) => {
  const { t } = useI18n();
  const { showToast } = useToast();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [showDeleted, setShowDeleted] = useState(true);

  // Multi-selection state for bulk delete
  const [selectedJobIds, setSelectedJobIds] = useState<string[]>([]);

  // Deletion modals
  const [jobToDelete, setJobToDelete] = useState<Job | null>(null);
  const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/api/jobs?includeDeleted=true');
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch jobs:', err);
      showToast('Failed to load service jobs list', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const isJobDeleted = (job: Job) => {
    return Boolean(job.isDeleted);
  };

  const isOlderThanSevenYears = (createdAtStr?: string) => {
    if (!createdAtStr) return false;
    const created = new Date(createdAtStr).getTime();
    if (isNaN(created)) return false;
    const sevenYearsMs = 7 * 365.25 * 24 * 60 * 60 * 1000;
    return Date.now() - created > sevenYearsMs;
  };

  const handleDeleteSingleJob = async (options: DeleteConfirmOptions) => {
    if (!jobToDelete) return;

    const res = await apiRequest(`/api/jobs/${jobToDelete.id}`, {
      method: 'DELETE',
      body: JSON.stringify(options),
    });

    if (res.isHardDeleted) {
      showToast(`Job record ${jobToDelete.id} permanently removed`, 'success', 'Purged');
    } else {
      showToast(`Job record ${jobToDelete.id} soft-deleted`, 'success', 'Record Deleted');
    }

    setJobToDelete(null);
    setSelectedJobIds((prev) => prev.filter((id) => id !== jobToDelete.id));
    fetchJobs();
  };

  const handleRestoreJob = async (job: Job) => {
    try {
      await apiRequest(`/api/jobs/${job.id}/restore`, {
        method: 'POST',
      });
      showToast(`Job record ${job.id} restored`, 'success', 'Job Restored');
      fetchJobs();
    } catch (err: any) {
      showToast(err.message || 'Failed to restore job', 'error');
    }
  };

  const handleBulkDelete = async (options: DeleteConfirmOptions) => {
    if (selectedJobIds.length === 0) return;

    const res = await apiRequest('/api/jobs/bulk-delete', {
      method: 'POST',
      body: JSON.stringify({
        jobIds: selectedJobIds,
        reason: options.reason,
        hardDelete: options.hardDelete,
      }),
    });

    showToast(
      res.message || `Deleted ${res.deletedCount || selectedJobIds.length} history records`,
      'success',
      'Bulk Deletion'
    );

    setShowBulkDeleteModal(false);
    setSelectedJobIds([]);
    fetchJobs();
  };

  const handleBulkRestore = async () => {
    if (selectedJobIds.length === 0) return;

    try {
      const res = await apiRequest('/api/jobs/bulk-restore', {
        method: 'POST',
        body: JSON.stringify({ jobIds: selectedJobIds }),
      });
      showToast(res.message || `Restored ${res.restoredCount} history records`, 'success', 'Bulk Restore');
      setSelectedJobIds([]);
      fetchJobs();
    } catch (err: any) {
      showToast(err.message || 'Failed to restore records', 'error');
    }
  };

  const toggleSelectJob = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedJobIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredJobs = jobs.filter((job) => {
    const isDel = isJobDeleted(job);

    if (!showDeleted && isDel) return false;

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
      if (statusFilter === 'deleted') {
        if (!isDel) return false;
      } else if (statusFilter === 'pending') {
        if (isDel || !['REQUESTED', 'AI_ANALYSIS', 'ASSIGNED'].includes(job.status)) return false;
      } else if (statusFilter === 'active') {
        if (isDel || !['ACCEPTED', 'ON_THE_WAY', 'REACHED', 'WORK_STARTED'].includes(job.status)) return false;
      } else if (statusFilter === 'review') {
        if (isDel || !['COMPLETED', 'WAITING_FOR_ADMIN_VERIFICATION'].includes(job.status)) return false;
      } else if (statusFilter === 'closed') {
        if (isDel || !['ADMIN_VERIFIED', 'PAYMENT_PENDING', 'PAID', 'CLOSED'].includes(job.status)) return false;
      } else if (job.status !== statusFilter) {
        return false;
      }
    }

    if (priorityFilter !== 'all' && job.priority !== priorityFilter) {
      return false;
    }

    return true;
  });

  const toggleSelectAll = () => {
    if (selectedJobIds.length === filteredJobs.length && filteredJobs.length > 0) {
      setSelectedJobIds([]);
    } else {
      setSelectedJobIds(filteredJobs.map((j) => j.id));
    }
  };

  const deletedCount = jobs.filter(isJobDeleted).length;
  const allFilteredSelected = filteredJobs.length > 0 && selectedJobIds.length === filteredJobs.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Electrical Jobs & Service History</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Dispatch, track, verify, delete, and audit all client electrical service operations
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

          <div className="flex items-center gap-3 self-end sm:self-center">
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

            {/* Show Deleted Toggle */}
            <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-300 select-none bg-zinc-950 px-3.5 py-2 rounded-xl border border-zinc-800 hover:border-zinc-700 transition">
              <input
                type="checkbox"
                checked={showDeleted}
                onChange={(e) => setShowDeleted(e.target.checked)}
                className="rounded border-zinc-700 text-rose-500 focus:ring-rose-500 w-4 h-4 bg-zinc-900"
              />
              <span className="flex items-center gap-1.5">
                {showDeleted ? <Eye className="w-3.5 h-3.5 text-zinc-400" /> : <EyeOff className="w-3.5 h-3.5 text-zinc-500" />}
                Show Deleted ({deletedCount})
              </span>
            </label>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          {[
            { id: 'all', label: `All Jobs (${jobs.length})` },
            { id: 'pending', label: 'Pending Dispatch' },
            { id: 'active', label: 'Active on Field' },
            { id: 'review', label: 'Needs Verification' },
            { id: 'closed', label: 'Verified & Paid' },
            { id: 'deleted', label: `Deleted History (${deletedCount})` },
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

      {/* Bulk Action Toolbar (When 1+ items selected) */}
      {selectedJobIds.length > 0 && (
        <div className="p-3.5 rounded-2xl bg-zinc-900 border border-rose-500/40 shadow-2xl flex flex-wrap items-center justify-between gap-3 text-xs animate-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <div className="px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-500/30 text-rose-300 font-bold font-mono">
              {selectedJobIds.length} Selected
            </div>
            <span className="text-zinc-300 font-medium">Batch Operations</span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleBulkRestore}
              className="px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-bold transition flex items-center gap-1.5 active:scale-95"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restore Selected
            </button>

            <button
              type="button"
              onClick={() => setShowBulkDeleteModal(true)}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold transition flex items-center gap-1.5 shadow-lg shadow-rose-600/30 active:scale-95"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete {selectedJobIds.length} Records
            </button>

            <button
              type="button"
              onClick={() => setSelectedJobIds([])}
              className="px-3 py-2 rounded-xl bg-zinc-800 text-zinc-400 hover:text-white font-medium"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Jobs Table */}
      <div className="rounded-2xl bg-zinc-900/80 border border-zinc-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950/60 text-zinc-400 font-medium">
                <th className="py-3.5 px-4 w-10 text-center">
                  <button
                    type="button"
                    onClick={toggleSelectAll}
                    className="text-zinc-400 hover:text-white transition"
                    title={allFilteredSelected ? 'Deselect all' : 'Select all'}
                  >
                    {allFilteredSelected ? (
                      <CheckSquare className="w-4 h-4 text-cyan-400" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                </th>
                <th className="py-3.5 px-4">Job ID</th>
                <th className="py-3.5 px-4">Customer & Location</th>
                <th className="py-3.5 px-4">Service Category</th>
                <th className="py-3.5 px-4">Priority</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Technician</th>
                <th className="py-3.5 px-4 text-right">Final Bill</th>
                <th className="py-3.5 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {filteredJobs.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-zinc-500">
                    No matching service jobs or history records found.
                  </td>
                </tr>
              ) : (
                filteredJobs.map((job) => {
                  const isDel = isJobDeleted(job);
                  const isSelected = selectedJobIds.includes(job.id);
                  const isLocked = isOlderThanSevenYears(job.createdAt);

                  return (
                    <tr
                      key={job.id}
                      onClick={() => onSelectJob(job.id)}
                      className={`hover:bg-zinc-800/40 cursor-pointer transition ${
                        isDel ? 'bg-zinc-950/40 opacity-75' : isSelected ? 'bg-cyan-500/10' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4 text-center" onClick={(e) => toggleSelectJob(job.id, e)}>
                        <button type="button" className="text-zinc-400 hover:text-white transition">
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-cyan-400" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`font-mono font-bold ${isDel ? 'text-zinc-500 line-through' : 'text-cyan-400'}`}>
                          {job.id}
                        </span>
                        <span className="text-[10px] text-zinc-500 block">{formatDateTime(job.createdAt)}</span>
                        {isDel && job.deletedAt && (
                          <span className="text-[9px] text-rose-400/90 block">Deleted: {formatDate(job.deletedAt)}</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className={`font-semibold ${isDel ? 'text-zinc-400 line-through' : 'text-white'}`}>
                          {job.customerName}
                        </div>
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
                        {isDel ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-rose-950 text-rose-300 border border-rose-800">
                            DELETED
                          </span>
                        ) : (
                          <StatusBadge status={job.status} size="sm" />
                        )}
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
                        <div className="flex items-center justify-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => onSelectJob(job.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 font-semibold transition text-[11px]"
                          >
                            Inspect
                          </button>

                          {isDel ? (
                            <button
                              type="button"
                              onClick={() => handleRestoreJob(job)}
                              className="p-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 transition"
                              title="Restore service history record"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setJobToDelete(job)}
                              className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-600 border border-rose-500/30 text-rose-400 hover:text-white transition"
                              title="Delete history record"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Single Job Modal */}
      {jobToDelete && (
        <ConfirmDeleteModal
          isOpen={Boolean(jobToDelete)}
          onClose={() => setJobToDelete(null)}
          onConfirm={handleDeleteSingleJob}
          title={`Delete Service History ${jobToDelete.id}?`}
          itemName={jobToDelete.id}
          itemType="history"
          blockingWarning={
            isOlderThanSevenYears(jobToDelete.createdAt)
              ? 'Cannot delete service history record older than 7 years due to statutory tax audit compliance rules.'
              : null
          }
          itemDetails={
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Job ID:</span>
                <span className="font-mono font-bold text-cyan-400">{jobToDelete.id}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Category:</span>
                <span className="text-white font-semibold">{jobToDelete.category}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Customer:</span>
                <span className="text-zinc-200">{jobToDelete.customerName} ({jobToDelete.customerPhone})</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Status:</span>
                <span className="text-zinc-300 uppercase font-semibold">{jobToDelete.status}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Final Bill:</span>
                <span className="font-mono font-bold text-emerald-400">{formatCurrency(jobToDelete.finalAmount || 0)}</span>
              </div>
            </div>
          }
        />
      )}

      {/* Bulk Delete Modal */}
      {showBulkDeleteModal && (
        <ConfirmDeleteModal
          isOpen={showBulkDeleteModal}
          onClose={() => setShowBulkDeleteModal(false)}
          onConfirm={handleBulkDelete}
          title={`Bulk Delete ${selectedJobIds.length} History Records?`}
          itemName={`${selectedJobIds.length} Selected Records`}
          itemType="bulk_history"
          isBulk={true}
          itemCount={selectedJobIds.length}
          itemDetails={
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Total Records:</span>
                <span className="font-bold text-rose-400">{selectedJobIds.length} items</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Target IDs:</span>
                <span className="font-mono text-zinc-300 truncate max-w-[280px]">
                  {selectedJobIds.slice(0, 5).join(', ')}{selectedJobIds.length > 5 ? ` +${selectedJobIds.length - 5} more` : ''}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">7-Year Retention:</span>
                <span className="text-zinc-400 text-[11px]">Any records older than 7 years will be automatically protected & skipped.</span>
              </div>
            </div>
          }
        />
      )}
    </div>
  );
};
