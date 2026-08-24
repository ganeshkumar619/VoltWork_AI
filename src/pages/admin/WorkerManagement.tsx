import React, { useState, useEffect } from 'react';
import {
  UserCheck,
  Plus,
  Search,
  Phone,
  Mail,
  MapPin,
  Star,
  CheckCircle,
  XCircle,
  Clock,
  Shield,
  Zap,
  Wrench,
  DollarSign,
  X,
  Trash2,
  RotateCcw,
  AlertTriangle,
  Filter,
  Eye,
  EyeOff,
} from 'lucide-react';
import { apiRequest } from '../../lib/api.ts';
import { formatCurrency, formatDate } from '../../lib/formatters.ts';
import { ConfirmDeleteModal, DeleteConfirmOptions } from '../../components/ConfirmDeleteModal.tsx';
import { useToast } from '../../components/ToastNotification.tsx';
import type { WorkerProfile } from '../../types/index.ts';

export const WorkerManagement: React.FC = () => {
  const { showToast } = useToast();
  const [workers, setWorkers] = useState<WorkerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDeleted, setShowDeleted] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive' | 'deleted'>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  // Delete modal state
  const [workerToDelete, setWorkerToDelete] = useState<WorkerProfile | null>(null);

  // Add Worker Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    skills: 'Wiring, MCB / DB, General',
    experienceYears: 3,
    salaryType: 'monthly',
    basicSalary: 18000,
    commissionRate: 10,
    address: 'Chennai, Tamil Nadu',
  });

  const fetchWorkers = async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/api/workers?includeDeleted=true');
      setWorkers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load workers:', err);
      showToast('Failed to load workforce list', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkers();
  }, []);

  const handleAddWorker = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/workers', {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          skills: formData.skills.split(',').map((s) => s.trim()).filter(Boolean),
          experienceYears: Number(formData.experienceYears),
          basicSalary: Number(formData.basicSalary),
          commissionRate: Number(formData.commissionRate),
        }),
      });

      setShowAddModal(false);
      fetchWorkers();
      showToast(`Electrician ${formData.name} added successfully`, 'success', 'Worker Created');
      setFormData({
        name: '',
        email: '',
        phone: '',
        password: '',
        skills: 'Wiring, MCB / DB, General',
        experienceYears: 3,
        salaryType: 'monthly',
        basicSalary: 18000,
        commissionRate: 10,
        address: 'Chennai, Tamil Nadu',
      });
    } catch (err: any) {
      showToast(err.message || 'Failed to add worker', 'error');
    }
  };

  const handleExecuteDelete = async (options: DeleteConfirmOptions) => {
    if (!workerToDelete) return;

    const res = await apiRequest(`/api/workers/${workerToDelete.id}`, {
      method: 'DELETE',
      body: JSON.stringify(options),
    });

    if (res.isHardDeleted) {
      showToast(`Worker ${workerToDelete.name} permanently purged from system`, 'success', 'Hard Deleted');
    } else {
      showToast(`Worker ${workerToDelete.name} soft-deleted successfully`, 'success', 'Worker Deactivated');
    }

    setWorkerToDelete(null);
    fetchWorkers();
  };

  const handleRestoreWorker = async (worker: WorkerProfile) => {
    try {
      await apiRequest(`/api/workers/${worker.id}/restore`, {
        method: 'POST',
      });
      showToast(`Worker ${worker.name} restored to active status`, 'success', 'Worker Restored');
      fetchWorkers();
    } catch (err: any) {
      showToast(err.message || 'Failed to restore worker', 'error');
    }
  };

  const isWorkerDeleted = (w: WorkerProfile) => {
    return w.status === 'DELETED' || w.status === 'deleted';
  };

  const activeTechnicians = workers.filter((w) => !isWorkerDeleted(w) && w.status !== 'inactive');
  const otherAvailableWorkers = workers.filter(
    (w) => workerToDelete && w.id !== workerToDelete.id && !isWorkerDeleted(w)
  );

  const filtered = workers.filter((w) => {
    const isDel = isWorkerDeleted(w);

    if (!showDeleted && isDel) return false;

    if (statusFilter === 'active' && (isDel || w.status === 'inactive')) return false;
    if (statusFilter === 'inactive' && (isDel || w.status === 'active')) return false;
    if (statusFilter === 'deleted' && !isDel) return false;

    const q = searchQuery.toLowerCase();
    return (
      w.name.toLowerCase().includes(q) ||
      w.email.toLowerCase().includes(q) ||
      w.phone.includes(q) ||
      w.skills.some((s) => s.toLowerCase().includes(q))
    );
  });

  const deletedCount = workers.filter(isWorkerDeleted).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Field Electricians & Workforce</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Manage certified electricians, availability status, deletion lifecycle, and audit logs
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 text-xs font-extrabold shadow-lg shadow-cyan-500/20 transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add New Electrician
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search electrician by name, phone, skill..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex items-center gap-3 self-end sm:self-center">
            {/* Show Deleted Toggle */}
            <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-300 select-none bg-zinc-950 px-3.5 py-2.5 rounded-xl border border-zinc-800 hover:border-zinc-700 transition">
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

        {/* Status Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          {[
            { id: 'all', label: `All Workers (${workers.length})` },
            { id: 'active', label: `Active (${activeTechnicians.length})` },
            { id: 'inactive', label: `Inactive (${workers.filter((w) => w.status === 'inactive').length})` },
            { id: 'deleted', label: `Deleted (${deletedCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id as any)}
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

      {/* Workers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.length === 0 ? (
          <div className="col-span-full py-16 text-center text-zinc-500 rounded-2xl bg-zinc-900/40 border border-zinc-800/60">
            No technicians match the current filter criteria.
          </div>
        ) : (
          filtered.map((w) => {
            const isDel = isWorkerDeleted(w);
            const hasActiveJobs = Boolean(w.activeJobId);

            return (
              <div
                key={w.id}
                className={`p-5 rounded-2xl border transition space-y-4 shadow-lg relative overflow-hidden ${
                  isDel
                    ? 'bg-zinc-950/60 border-rose-950/40 opacity-75 ring-1 ring-rose-900/30'
                    : 'bg-zinc-900/80 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                {/* Deleted Banner Header if soft deleted */}
                {isDel && (
                  <div className="flex items-center justify-between p-2 rounded-xl bg-rose-950/50 border border-rose-900/40 text-[11px] text-rose-300">
                    <div className="flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                      <span className="font-bold uppercase tracking-wider">Deactivated & Deleted</span>
                    </div>
                    {w.deletedAt && <span className="text-[10px] text-rose-400/80">{formatDate(w.deletedAt)}</span>}
                  </div>
                )}

                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center font-extrabold text-sm ${
                        isDel
                          ? 'bg-zinc-800 border-zinc-700 text-zinc-500 line-through'
                          : 'bg-cyan-500/15 border-cyan-500/30 text-cyan-300'
                      }`}
                    >
                      {w.name[0]}
                    </div>
                    <div>
                      <h3
                        className={`text-sm font-bold ${
                          isDel ? 'text-zinc-400 line-through' : 'text-white'
                        }`}
                      >
                        {w.name}
                      </h3>
                      <div className="flex items-center gap-1 text-[11px] text-zinc-400">
                        <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                        <span>{w.rating || 5.0} rating</span>
                        <span>• {w.experienceYears}y exp</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isDel ? (
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase bg-rose-900/40 text-rose-300 border border-rose-700/50">
                        DELETED
                      </span>
                    ) : (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase ${
                          w.availability === 'available'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : w.availability === 'on_job'
                            ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                            : 'bg-zinc-800 text-zinc-400'
                        }`}
                      >
                        {w.availability.replace('_', ' ')}
                      </span>
                    )}
                  </div>
                </div>

                {/* Skills Pills */}
                <div>
                  <span className="text-[11px] text-zinc-500 block mb-1.5 font-medium">Specializations:</span>
                  <div className="flex flex-wrap gap-1">
                    {w.skills.map((s, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] px-2 py-0.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-300"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Contact & Pay Details */}
                <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800/80 text-[11px] space-y-1.5 text-zinc-400">
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-zinc-500" />
                    <span className="text-zinc-200 font-mono">{w.phone}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-zinc-500" />
                    <span className="truncate">{w.email}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-zinc-800">
                    <span>Base Salary:</span>
                    <span className="font-mono font-bold text-white">{formatCurrency(w.basicSalary)} /mo</span>
                  </div>
                </div>

                {/* Deletion Reason preview if soft-deleted */}
                {isDel && w.deletionReason && (
                  <div className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800/80 text-[11px] text-zinc-400">
                    <span className="text-rose-400 font-semibold block text-[10px]">Deletion Reason:</span>
                    <p className="italic text-zinc-300">"{w.deletionReason}"</p>
                  </div>
                )}

                {/* Bottom Actions Row */}
                <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80 text-[11px]">
                  <span className="text-cyan-400/90 font-mono">{w.completedJobsCount || 0} jobs done</span>

                  <div className="flex items-center gap-2">
                    {isDel ? (
                      /* Restore Button */
                      <button
                        type="button"
                        onClick={() => handleRestoreWorker(w)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-bold transition flex items-center gap-1.5 shadow-sm active:scale-95"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Restore Worker
                      </button>
                    ) : (
                      /* Red Delete Button */
                      <button
                        type="button"
                        onClick={() => setWorkerToDelete(w)}
                        className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30 transition flex items-center gap-1.5 font-bold shadow-sm active:scale-95 group"
                        title="Delete or Deactivate Worker"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-rose-400 group-hover:text-white" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Worker Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-zinc-900 border border-zinc-700 rounded-3xl max-w-lg w-full p-6 shadow-2xl text-zinc-100 relative">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-lg font-bold text-white mb-1">Add New Field Electrician</h2>
            <p className="text-xs text-zinc-400 mb-4">Create account credentials & assign salary tier</p>

            <form onSubmit={handleAddWorker} className="space-y-3 text-xs">
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Senthil Nathan"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Email (Login ID)</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="worker@voltwork.ai"
                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98765 11223"
                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Initial Password</label>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Password for mobile app login"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Skills (comma separated)</label>
                <input
                  type="text"
                  value={formData.skills}
                  onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                  placeholder="Wiring, Fan Repair, MCB / DB, Inverter, Motors"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Basic Monthly Pay (₹)</label>
                  <input
                    type="number"
                    value={formData.basicSalary}
                    onChange={(e) => setFormData({ ...formData, basicSalary: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Commission Rate (%)</label>
                  <input
                    type="number"
                    value={formData.commissionRate}
                    onChange={(e) => setFormData({ ...formData, commissionRate: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-bold"
                >
                  Save Electrician
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {workerToDelete && (
        <ConfirmDeleteModal
          isOpen={Boolean(workerToDelete)}
          onClose={() => setWorkerToDelete(null)}
          onConfirm={handleExecuteDelete}
          title={`Delete Electrician ${workerToDelete.name}?`}
          itemName={workerToDelete.name}
          itemType="worker"
          activeJobsCount={workerToDelete.activeJobId ? 1 : 0}
          availableWorkers={otherAvailableWorkers}
          blockingWarning={
            activeTechnicians.length <= 1 && !isWorkerDeleted(workerToDelete)
              ? 'Cannot delete worker. Minimum one certified field technician must remain active in the system to service incoming jobs.'
              : null
          }
          itemDetails={
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Technician:</span>
                <span className="font-bold text-white">{workerToDelete.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Mobile Phone:</span>
                <span className="font-mono text-cyan-400">{workerToDelete.phone}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Status:</span>
                <span className="uppercase text-zinc-300 font-semibold">{workerToDelete.status}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Completed Service Jobs:</span>
                <span className="font-bold text-emerald-400">{workerToDelete.completedJobsCount || 0}</span>
              </div>
            </div>
          }
        />
      )}
    </div>
  );
};
