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
} from 'lucide-react';
import { apiRequest } from '../../lib/api.ts';
import { formatCurrency, formatDate } from '../../lib/formatters.ts';
import type { WorkerProfile } from '../../types/index.ts';

export const WorkerManagement: React.FC = () => {
  const [workers, setWorkers] = useState<WorkerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // Add Worker Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    skills: 'Wiring, MCB / DB, General',
    experienceYears: 3,
    salaryType: 'fixed',
    basicSalary: 18000,
    commissionRate: 10,
    address: 'Chennai, Tamil Nadu',
  });

  const fetchWorkers = async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/api/workers');
      setWorkers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load workers:', err);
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
      setFormData({
        name: '',
        email: '',
        phone: '',
        password: '',
        skills: 'Wiring, MCB / DB, General',
        experienceYears: 3,
        salaryType: 'fixed',
        basicSalary: 18000,
        commissionRate: 10,
        address: 'Chennai, Tamil Nadu',
      });
    } catch (err: any) {
      alert(err.message || 'Failed to add worker');
    }
  };

  const filtered = workers.filter((w) => {
    const q = searchQuery.toLowerCase();
    return (
      w.name.toLowerCase().includes(q) ||
      w.email.toLowerCase().includes(q) ||
      w.phone.includes(q) ||
      w.skills.some((s) => s.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Field Electricians & Workforce</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Manage unlimited certified electricians, availability, skills, and GPS locations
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

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search electrician by name, phone, skill..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-900/80 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-500"
        />
      </div>

      {/* Workers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((w) => (
          <div
            key={w.id}
            className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700 transition space-y-4 shadow-lg"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-300 font-extrabold text-sm">
                  {w.name[0]}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{w.name}</h3>
                  <div className="flex items-center gap-1 text-[11px] text-zinc-400">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    <span>{w.rating || 5.0} rating</span>
                    <span>• {w.experienceYears}y exp</span>
                  </div>
                </div>
              </div>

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

            {/* Live GPS badge */}
            <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-1">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                {w.currentLat ? `${w.currentLat.toFixed(3)}, ${w.currentLng?.toFixed(3)}` : 'Stationary Base'}
              </span>
              <span className="text-cyan-400/90 font-mono">{w.completedJobsCount || 0} jobs done</span>
            </div>
          </div>
        ))}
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
    </div>
  );
};
