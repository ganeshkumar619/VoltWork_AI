import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  Plus,
  Search,
  CheckCircle2,
  DollarSign,
  Receipt,
  X,
  Phone,
  Send,
} from 'lucide-react';
import { apiRequest } from '../../lib/api.ts';
import { formatCurrency, formatDateTime } from '../../lib/formatters.ts';
import type { PaymentRecord, Job } from '../../types/index.ts';

export const PaymentsManagement: React.FC = () => {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [showRecordModal, setShowRecordModal] = useState(false);

  const [formData, setFormData] = useState({
    jobId: '',
    amount: 500,
    paymentMethod: 'upi',
    transactionRef: '',
    notes: 'Payment confirmed by Admin',
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [payData, jobsData] = await Promise.all([
        apiRequest('/api/billing/payments'),
        apiRequest('/api/jobs'),
      ]);
      setPayments(Array.isArray(payData) ? payData : []);
      setJobs(Array.isArray(jobsData) ? jobsData : []);
      if (jobsData.length > 0) {
        setFormData((prev) => ({ ...prev, jobId: jobsData[0].id }));
      }
    } catch (err) {
      console.error('Failed to load payments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/billing/record-payment', {
        method: 'POST',
        body: JSON.stringify(formData),
      });

      setShowRecordModal(false);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to record payment');
    }
  };

  const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Billing & Customer Payments</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Real-time audit of all customer digital & cash transactions
          </p>
        </div>

        <button
          onClick={() => setShowRecordModal(true)}
          className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 text-xs font-extrabold shadow-lg shadow-cyan-500/20 transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Record Offline Payment
        </button>
      </div>

      {/* Revenue Card */}
      <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 flex items-center justify-between">
        <div>
          <span className="text-xs text-zinc-400 font-semibold">Total Revenue Collected (All Time)</span>
          <p className="text-3xl font-black text-emerald-400 font-mono mt-1">{formatCurrency(totalCollected)}</p>
        </div>
        <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <DollarSign className="w-6 h-6" />
        </div>
      </div>

      {/* Payments Table */}
      <div className="rounded-2xl bg-zinc-900/80 border border-zinc-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950/60 text-zinc-400 font-medium">
                <th className="py-3.5 px-4">Payment ID</th>
                <th className="py-3.5 px-4">Job Reference</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Method</th>
                <th className="py-3.5 px-4">Transaction Ref</th>
                <th className="py-3.5 px-4 text-right">Amount</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4">Date & Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-zinc-500">
                    No payment records in database.
                  </td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p.id} className="hover:bg-zinc-800/40 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-cyan-400">{p.id}</td>
                    <td className="py-3.5 px-4 font-mono text-zinc-300">{p.jobId}</td>
                    <td className="py-3.5 px-4 font-semibold text-white">{p.customerName}</td>
                    <td className="py-3.5 px-4">
                      <span className="text-[10px] px-2 py-0.5 rounded uppercase font-bold bg-zinc-800 text-zinc-300">
                        {p.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-zinc-400 text-[11px]">{p.transactionRef || '—'}</td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-400 text-sm">
                      {formatCurrency(p.amount)}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        PAID
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-zinc-400 text-[11px]">{formatDateTime(p.paymentDate)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Payment Modal */}
      {showRecordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-zinc-900 border border-zinc-700 rounded-3xl max-w-md w-full p-6 shadow-2xl text-zinc-100 relative">
            <button
              onClick={() => setShowRecordModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-zinc-800 text-zinc-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-lg font-bold text-white mb-1">Record Offline Payment</h2>
            <p className="text-xs text-zinc-400 mb-4">Mark customer invoice as paid in cash or offline transfer</p>

            <form onSubmit={handleRecordPayment} className="space-y-3 text-xs">
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Select Job</label>
                <select
                  required
                  value={formData.jobId}
                  onChange={(e) => setFormData({ ...formData, jobId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-cyan-500"
                >
                  {jobs.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.id} — {j.customerName} ({j.category})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Received Amount (₹)</label>
                <input
                  type="number"
                  required
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white font-mono text-base font-bold focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Payment Method</label>
                <select
                  value={formData.paymentMethod}
                  onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value="cash">Cash on Delivery / Direct Cash</option>
                  <option value="upi">UPI / GPay / QR Scan</option>
                  <option value="card">Card POS Terminal</option>
                  <option value="netbanking">Net Banking Transfer</option>
                </select>
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Transaction Ref / Cheque No.</label>
                <input
                  type="text"
                  value={formData.transactionRef}
                  onChange={(e) => setFormData({ ...formData, transactionRef: e.target.value })}
                  placeholder="Optional reference number"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowRecordModal(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold"
                >
                  Confirm & Update Job Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
