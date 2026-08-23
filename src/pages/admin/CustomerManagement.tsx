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
} from 'lucide-react';
import { apiRequest } from '../../lib/api.ts';
import { formatCurrency, formatDate, formatDateTime } from '../../lib/formatters.ts';
import { StatusBadge } from '../../components/StatusBadge.tsx';
import type { CustomerProfile, Job, ServiceHistoryItem } from '../../types/index.ts';

export const CustomerManagement: React.FC = () => {
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // History modal
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerProfile | null>(null);
  const [historyItems, setHistoryItems] = useState<ServiceHistoryItem[]>([]);
  const [customerJobs, setCustomerJobs] = useState<Job[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/api/customers');
      setCustomers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load customers:', err);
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
      const data = await apiRequest(`/api/customers/${customer.id}/history`);
      setHistoryItems(data.history || []);
      setCustomerJobs(data.jobs || []);
    } catch (err) {
      console.error('Failed to load customer history:', err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const filtered = customers.filter((c) => {
    const q = searchQuery.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.phone.includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.address.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Customer Directory & History</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Track customer contact profiles, service addresses, and permanent previous repair history
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search customer by name, mobile number, address..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-500"
        />
      </div>

      {/* Customers List */}
      <div className="rounded-2xl bg-zinc-900/80 border border-zinc-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950/60 text-zinc-400 font-medium">
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Phone (SMS)</th>
                <th className="py-3.5 px-4">Service Address</th>
                <th className="py-3.5 px-4">GPS Coordinates</th>
                <th className="py-3.5 px-4 text-right">Total Spent</th>
                <th className="py-3.5 px-4 text-center">Previous Repairs</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-500">
                    No customers found in database.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-zinc-800/40 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white text-sm">{c.name}</div>
                      <div className="text-[10px] text-zinc-400">{c.email}</div>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-cyan-400 font-medium">{c.phone}</td>

                    <td className="py-3.5 px-4 text-zinc-300 max-w-[200px] truncate">{c.address}</td>

                    <td className="py-3.5 px-4 font-mono text-zinc-400 text-[11px]">
                      {c.latitude ? `${c.latitude.toFixed(4)}, ${c.longitude?.toFixed(4)}` : '—'}
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-400">
                      {formatCurrency(c.totalSpent)}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <button
                        onClick={() => openHistoryModal(c)}
                        className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-cyan-500/20 hover:text-cyan-300 text-zinc-300 font-semibold transition flex items-center gap-1.5 mx-auto"
                      >
                        <Clock className="w-3.5 h-3.5 text-cyan-400" />
                        View History ({c.totalJobsCount || 0})
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Full Repair History Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-zinc-900 border border-zinc-700 rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl text-zinc-100 relative max-h-[85vh] flex flex-col">
            <button
              onClick={() => setSelectedCustomer(null)}
              className="absolute top-5 right-5 p-1.5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-4">
              <div className="flex items-center gap-2 mb-1">
                <Clock className="w-5 h-5 text-cyan-400" />
                <h2 className="text-lg font-bold text-white">Previous Repair History</h2>
              </div>
              <p className="text-xs text-zinc-400">
                Customer: <strong className="text-zinc-200">{selectedCustomer.name}</strong> • Phone:{' '}
                <span className="font-mono text-cyan-400">{selectedCustomer.phone}</span>
              </p>
              <p className="text-[11px] text-zinc-500 mt-0.5">Address: {selectedCustomer.address}</p>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              {historyLoading ? (
                <div className="py-12 text-center text-xs text-zinc-400">Loading history records...</div>
              ) : customerJobs.length === 0 ? (
                <div className="py-12 text-center text-xs text-zinc-500">
                  No previous service records registered for this customer.
                </div>
              ) : (
                customerJobs.map((job) => (
                  <div key={job.id} className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 text-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-cyan-400">{job.id}</span>
                        <StatusBadge status={job.status} size="sm" />
                      </div>
                      <span className="text-zinc-500">{formatDate(job.createdAt)}</span>
                    </div>

                    <div>
                      <h4 className="font-semibold text-white text-sm">{job.category}</h4>
                      <p className="text-zinc-300 mt-1">"{job.problemDescription}"</p>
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
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
