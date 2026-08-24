import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Phone,
  MapPin,
  Clock,
  Briefcase,
  DollarSign,
  ChevronRight,
  X,
  FileText,
  ShieldCheck,
  Trash2,
  RotateCcw,
  AlertTriangle,
  Eye,
  EyeOff,
  Filter,
  CreditCard,
  Plus,
} from 'lucide-react';
import { apiRequest } from '../../lib/api.ts';
import { formatCurrency, formatDate, formatDateTime } from '../../lib/formatters.ts';
import { StatusBadge } from '../../components/StatusBadge.tsx';
import { ConfirmDeleteModal, DeleteConfirmOptions } from '../../components/ConfirmDeleteModal.tsx';
import { useToast } from '../../components/ToastNotification.tsx';
import type { CustomerProfile, Job, ServiceHistoryItem } from '../../types/index.ts';

export const CustomerManagement: React.FC = () => {
  const { showToast } = useToast();
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDeleted, setShowDeleted] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'deleted'>('all');

  // History modal
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerProfile | null>(null);
  const [historyItems, setHistoryItems] = useState<ServiceHistoryItem[]>([]);
  const [customerJobs, setCustomerJobs] = useState<Job[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Deletion modals
  const [customerToDelete, setCustomerToDelete] = useState<CustomerProfile | null>(null);
  const [jobToDelete, setJobToDelete] = useState<Job | null>(null);
  const [deletingAllCustomerHistory, setDeletingAllCustomerHistory] = useState<CustomerProfile | null>(null);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/api/customers?includeDeleted=true');
      setCustomers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load customers:', err);
      showToast('Failed to load customers directory', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const openHistoryModal = async (customer: CustomerProfile) => {
    setSelectedCustomer(customer);
    setHistoryLoading(true);
    try {
      const data = await apiRequest(`/api/customers/${customer.id}/history?includeDeleted=true`);
      setHistoryItems(data.history || []);
      setCustomerJobs(data.jobs || []);
    } catch (err) {
      console.error('Failed to load customer history:', err);
      showToast('Failed to load repair history', 'error');
    } finally {
      setHistoryLoading(false);
    }
  };

  const isCustomerDeleted = (c: CustomerProfile) => {
    return c.status === 'DELETED' || c.status === 'deleted';
  };

  const handleDeleteCustomer = async (options: DeleteConfirmOptions) => {
    if (!customerToDelete) return;

    const res = await apiRequest(`/api/customers/${customerToDelete.id}`, {
      method: 'DELETE',
      body: JSON.stringify(options),
    });

    if (res.isHardDeleted) {
      showToast(`Customer ${customerToDelete.name} permanently purged`, 'success', 'Customer Purged');
    } else {
      showToast(`Customer ${customerToDelete.name} soft-deleted and archived`, 'success', 'Customer Deactivated');
    }

    setCustomerToDelete(null);
    fetchCustomers();
  };

  const handleRestoreCustomer = async (customer: CustomerProfile) => {
    try {
      await apiRequest(`/api/customers/${customer.id}/restore`, {
        method: 'POST',
      });
      showToast(`Customer ${customer.name} restored to active status`, 'success', 'Customer Restored');
      fetchCustomers();
    } catch (err: any) {
      showToast(err.message || 'Failed to restore customer', 'error');
    }
  };

  const handleDeleteSingleJob = async (options: DeleteConfirmOptions) => {
    if (!jobToDelete) return;

    const res = await apiRequest(`/api/jobs/${jobToDelete.id}`, {
      method: 'DELETE',
      body: JSON.stringify(options),
    });

    showToast(`Service record ${jobToDelete.id} removed`, 'success', 'History Deleted');
    setJobToDelete(null);

    // Refresh history modal
    if (selectedCustomer) {
      openHistoryModal(selectedCustomer);
    }
    fetchCustomers();
  };

  const handleDeleteAllCustomerHistory = async (options: DeleteConfirmOptions) => {
    if (!deletingAllCustomerHistory) return;

    const res = await apiRequest(`/api/customers/${deletingAllCustomerHistory.id}/history`, {
      method: 'DELETE',
      body: JSON.stringify(options),
    });

    showToast(`All service history records for ${deletingAllCustomerHistory.name} deleted`, 'success', 'History Purged');
    setDeletingAllCustomerHistory(null);

    if (selectedCustomer) {
      openHistoryModal(selectedCustomer);
    }
    fetchCustomers();
  };

  const filtered = customers.filter((c) => {
    const isDel = isCustomerDeleted(c);

    if (!showDeleted && isDel) return false;
    if (statusFilter === 'active' && isDel) return false;
    if (statusFilter === 'deleted' && !isDel) return false;

    const q = searchQuery.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.phone.includes(q) ||
      (c.email && c.email.toLowerCase().includes(q)) ||
      (c.address && c.address.toLowerCase().includes(q))
    );
  });

  const deletedCount = customers.filter(isCustomerDeleted).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Customer Directory & History</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Manage customer records, unpaid bill verification, active service orders, and history deletion
          </p>
        </div>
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
              placeholder="Search customer by name, mobile number, address..."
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
            { id: 'all', label: `All Customers (${customers.length})` },
            { id: 'active', label: `Active (${customers.filter((c) => !isCustomerDeleted(c)).length})` },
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

      {/* Customers List Table */}
      <div className="rounded-2xl bg-zinc-900/80 border border-zinc-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950/60 text-zinc-400 font-medium">
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Phone</th>
                <th className="py-3.5 px-4">Address</th>
                <th className="py-3.5 px-4 text-right">Total Spent</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-center">History</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-zinc-500">
                    No customers found matching filter criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => {
                  const isDel = isCustomerDeleted(c);
                  const hasUnpaid = (c as any).unpaidAmount > 0;
                  const hasActiveOrders = (c as any).activeJobsCount > 0;

                  return (
                    <tr
                      key={c.id}
                      className={`hover:bg-zinc-800/40 transition ${
                        isDel ? 'bg-zinc-950/40 opacity-75' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <div className={`font-bold text-sm ${isDel ? 'text-zinc-400 line-through' : 'text-white'}`}>
                          {c.name}
                        </div>
                        <div className="text-[10px] text-zinc-400">{c.email}</div>
                        {isDel && c.deletedAt && (
                          <span className="text-[9px] text-rose-400/90 block mt-0.5">
                            Deleted: {formatDate(c.deletedAt)}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 font-mono text-cyan-400 font-medium">{c.phone}</td>

                      <td className="py-3.5 px-4 text-zinc-300 max-w-[200px] truncate">{c.address || '—'}</td>

                      <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-400">
                        {formatCurrency(c.totalSpent || 0)}
                        {hasUnpaid && (
                          <div className="text-[10px] text-rose-400 font-normal">
                            Unpaid: {formatCurrency((c as any).unpaidAmount)}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        {isDel ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-rose-950/70 text-rose-300 border border-rose-800/50">
                            DELETED
                          </span>
                        ) : hasActiveOrders ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-500/15 text-amber-300 border border-amber-500/30 animate-pulse">
                            ACTIVE JOB
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            ACTIVE
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => openHistoryModal(c)}
                          className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-cyan-500/20 hover:text-cyan-300 text-zinc-300 font-semibold transition flex items-center gap-1.5 mx-auto text-[11px]"
                        >
                          <Clock className="w-3.5 h-3.5 text-cyan-400" />
                          <span>History ({c.totalJobsCount || 0})</span>
                        </button>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {isDel ? (
                            /* Restore Button */
                            <button
                              type="button"
                              onClick={() => handleRestoreCustomer(c)}
                              className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-bold transition flex items-center gap-1.5 shadow-sm active:scale-95 text-[11px]"
                              title="Restore customer account"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              Restore
                            </button>
                          ) : (
                            /* Red Delete Button */
                            <button
                              type="button"
                              onClick={() => setCustomerToDelete(c)}
                              className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30 transition flex items-center gap-1.5 font-bold shadow-sm active:scale-95 group text-[11px]"
                              title="Delete Customer Profile"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-rose-400 group-hover:text-white" />
                              <span>Delete</span>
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

      {/* Customer Full Repair History Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-zinc-900 border border-zinc-700 rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl text-zinc-100 relative max-h-[88vh] flex flex-col">
            <button
              onClick={() => setSelectedCustomer(null)}
              className="absolute top-5 right-5 p-1.5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-4 flex flex-wrap items-start justify-between gap-3 pr-8">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Clock className="w-5 h-5 text-cyan-400" />
                  <h2 className="text-lg font-bold text-white">Previous Repair History</h2>
                </div>
                <p className="text-xs text-zinc-400">
                  Customer: <strong className="text-zinc-200">{selectedCustomer.name}</strong> • Phone:{' '}
                  <span className="font-mono text-cyan-400">{selectedCustomer.phone}</span>
                </p>
                <p className="text-[11px] text-zinc-500 mt-0.5">Address: {selectedCustomer.address || '—'}</p>
              </div>

              {/* Bulk Delete All History Button for this customer */}
              {customerJobs.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDeletingAllCustomerHistory(selectedCustomer)}
                  className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-600 border border-rose-500/30 text-rose-300 hover:text-white font-bold transition flex items-center gap-1.5 text-xs shadow-sm active:scale-95"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete All History
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto space-y-3.5 pr-1">
              {historyLoading ? (
                <div className="py-12 text-center text-xs text-zinc-400">Loading history records...</div>
              ) : customerJobs.length === 0 ? (
                <div className="py-12 text-center text-xs text-zinc-500 rounded-2xl bg-zinc-950/60 border border-zinc-800">
                  No service records registered for this customer.
                </div>
              ) : (
                customerJobs.map((job) => {
                  const isJobDel = job.isDeleted;
                  return (
                    <div
                      key={job.id}
                      className={`p-4 rounded-2xl border text-xs space-y-3 relative ${
                        isJobDel
                          ? 'bg-zinc-950/40 border-rose-950/40 opacity-70'
                          : 'bg-zinc-950 border-zinc-800'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`font-mono font-bold ${isJobDel ? 'text-zinc-500 line-through' : 'text-cyan-400'}`}>
                            {job.id}
                          </span>
                          <StatusBadge status={job.status} size="sm" />
                          {isJobDel && (
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-rose-950 text-rose-300 border border-rose-800">
                              DELETED
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-zinc-500">{formatDate(job.createdAt)}</span>
                          {!isJobDel && (
                            <button
                              type="button"
                              onClick={() => setJobToDelete(job)}
                              className="p-1.5 rounded-lg bg-zinc-900 hover:bg-rose-600 text-zinc-400 hover:text-white transition"
                              title="Delete this history item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-semibold text-white text-sm">{job.category}</h4>
                        <p className="text-zinc-300 mt-1">"{job.problemDescription || job.description}"</p>
                      </div>

                      {job.workerNotes && (
                        <div className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800/80 text-zinc-300">
                          <span className="text-zinc-500 block text-[10px] mb-0.5">Technician Solution:</span>
                          {job.workerNotes}
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80 text-[11px]">
                        <span className="text-zinc-400">
                          Technician: <strong className="text-zinc-200">{job.assignedWorkerName || '—'}</strong>
                        </span>
                        <span className="font-mono font-bold text-emerald-400 text-sm">
                          {formatCurrency(job.finalAmount || 0)}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Customer Confirmation Modal */}
      {customerToDelete && (
        <ConfirmDeleteModal
          isOpen={Boolean(customerToDelete)}
          onClose={() => setCustomerToDelete(null)}
          onConfirm={handleDeleteCustomer}
          title={`Delete Customer ${customerToDelete.name}?`}
          itemName={customerToDelete.name}
          itemType="customer"
          blockingWarning={
            (customerToDelete as any).activeJobsCount > 0
              ? `Cannot delete customer. There are ${(customerToDelete as any).activeJobsCount} active/open service request(s) underway. Please complete or cancel them first.`
              : (customerToDelete as any).unpaidAmount > 0
              ? `Cannot delete customer. Pending unpaid bill balance of ${formatCurrency((customerToDelete as any).unpaidAmount)} exists. Please settle invoices before deletion.`
              : null
          }
          itemDetails={
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Customer Name:</span>
                <span className="font-bold text-white">{customerToDelete.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Phone Number:</span>
                <span className="font-mono text-cyan-400">{customerToDelete.phone}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Total Lifetime Spent:</span>
                <span className="font-mono font-bold text-emerald-400">{formatCurrency(customerToDelete.totalSpent || 0)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Service Jobs History:</span>
                <span className="font-bold text-zinc-200">{customerToDelete.totalJobsCount || 0} repairs</span>
              </div>
            </div>
          }
        />
      )}

      {/* Delete Single Job Modal */}
      {jobToDelete && (
        <ConfirmDeleteModal
          isOpen={Boolean(jobToDelete)}
          onClose={() => setJobToDelete(null)}
          onConfirm={handleDeleteSingleJob}
          title={`Delete History Record ${jobToDelete.id}?`}
          itemName={jobToDelete.id}
          itemType="history"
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
                <span className="text-zinc-200">{jobToDelete.customerName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Final Amount:</span>
                <span className="font-mono font-bold text-emerald-400">{formatCurrency(jobToDelete.finalAmount || 0)}</span>
              </div>
            </div>
          }
        />
      )}

      {/* Delete All History For Customer Modal */}
      {deletingAllCustomerHistory && (
        <ConfirmDeleteModal
          isOpen={Boolean(deletingAllCustomerHistory)}
          onClose={() => setDeletingAllCustomerHistory(null)}
          onConfirm={handleDeleteAllCustomerHistory}
          title={`Delete All Service History for ${deletingAllCustomerHistory.name}?`}
          itemName={`${deletingAllCustomerHistory.name}'s History`}
          itemType="bulk_history"
          isBulk={true}
          itemCount={customerJobs.length}
          itemDetails={
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Customer:</span>
                <span className="font-bold text-white">{deletingAllCustomerHistory.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Total Records to Delete:</span>
                <span className="font-bold text-rose-400">{customerJobs.length} records</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Scope:</span>
                <span className="text-zinc-300">All historical repair tickets for this customer</span>
              </div>
            </div>
          }
        />
      )}
    </div>
  );
};
