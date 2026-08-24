import React, { useState } from 'react';
import {
  Zap,
  Sparkles,
  ShieldCheck,
  Navigation,
  FileSpreadsheet,
  Banknote,
  MessageSquare,
  BarChart3,
  CheckCircle2,
  ArrowRight,
  Cpu,
  Clock,
  Wrench,
  Users,
  Shield,
  Layers,
  User,
  ChevronRight,
} from 'lucide-react';
import { useI18n } from '../lib/i18n.tsx';
import { RoleSelectModal } from '../components/RoleSelectModal.tsx';

interface LandingPageProps {
  onNavigate: (page: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const { t, language } = useI18n();
  const [roleModalOpen, setRoleModalOpen] = useState(false);

  const workflowSteps = [
    { num: '01', title: 'Request Service', desc: 'Customer describes electrical fault & shares GPS.' },
    { num: '02', title: 'AI Diagnostics', desc: 'Rule-based & Gemini engine analyzes category, priority & spares.' },
    { num: '03', title: 'Smart Dispatch', desc: 'Admin assigns electrician based on skills & distance.' },
    { num: '04', title: 'Live Tracking', desc: 'Technician on-the-way with consent GPS radar.' },
    { num: '05', title: 'Field Execution', desc: 'Photos, materials, & labour details captured.' },
    { num: '06', title: 'Admin Verification', desc: 'Master electrician reviews & sets final bill.' },
    { num: '07', title: 'SMS & Payment', desc: 'Admin dispatches SMS; customer pays online.' },
  ];

  const features = [
    {
      icon: Sparkles,
      title: 'AI Problem Analysis',
      desc: 'Instant electrical issue categorization, danger detection, and spares recommendation via Gemini 3.7 & instant rule engine fallback.',
      color: 'from-cyan-400 to-blue-500',
    },
    {
      icon: Users,
      title: 'Smart Worker Assignment',
      desc: 'Algorithmically rank field technicians by skill match, distance, live availability, and current workload.',
      color: 'from-blue-400 to-indigo-500',
    },
    {
      icon: Navigation,
      title: 'Live Job Radar & GPS',
      desc: 'Consent-based technician location tracking and one-tap navigation to the customer work site.',
      color: 'from-cyan-400 to-emerald-400',
    },
    {
      icon: Clock,
      title: 'Permanent Repair History',
      desc: 'Complete historical logs of past repairs, wiring schematics, and materials with role-based soft-deletion & audit recovery.',
      color: 'from-purple-400 to-pink-500',
    },
    {
      icon: Banknote,
      title: 'Workforce Salary Engine',
      desc: 'Comprehensive pay manager with basic pay, commissions, bonus, deductions, and attendance hours.',
      color: 'from-emerald-400 to-teal-500',
    },
    {
      icon: FileSpreadsheet,
      title: 'Strict Digital Billing',
      desc: 'Workers submit work details; only the Admin approves the final binding bill and invoice.',
      color: 'from-amber-400 to-orange-500',
    },
    {
      icon: MessageSquare,
      title: 'Admin-Controlled SMS',
      desc: 'Automated carrier-grade SMS dispatch with approved bill figures directly to the customer mobile.',
      color: 'from-blue-400 to-cyan-400',
    },
    {
      icon: BarChart3,
      title: 'Real Business Analytics',
      desc: 'Real database-calculated profit margins, revenue trends, top electricians, and job turnaround times.',
      color: 'from-indigo-400 to-purple-500',
    },
  ];

  const handleRoleSelected = (role: 'admin' | 'customer' | 'worker') => {
    setRoleModalOpen(false);
    if (role === 'admin') onNavigate('admin/login');
    else if (role === 'customer') onNavigate('customer/login');
    else if (role === 'worker') onNavigate('worker/login');
  };

  return (
    <div className="relative min-h-screen text-slate-100 overflow-hidden">
      {/* Role Selection Modal */}
      <RoleSelectModal
        isOpen={roleModalOpen}
        onClose={() => setRoleModalOpen(false)}
        onSelectRole={handleRoleSelected}
      />

      {/* Hero Section */}
      <section className="relative pt-16 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        {/* Glow Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold mb-6 shadow-[0_0_15px_rgba(34,211,238,0.25)]">
          <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span className="uppercase tracking-wider text-[11px] font-bold">NEXT-GEN ELECTRICAL WORKFORCE PLATFORM</span>
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tighter text-white max-w-4xl mx-auto leading-tight">
          Smart Electrical Service Management,{' '}
          <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
            Powered by AI
          </span>
        </h1>

        <p className="mt-6 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed font-normal">
          Manage customers, electrical service requests, AI diagnostics, field technicians, live GPS tracking, repair
          history, strict digital billing, worker salaries, and SMS communication in one unified enterprise platform.
        </p>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={() => onNavigate('register')}
            className="px-6 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(34,211,238,0.4)] transition transform hover:-translate-y-0.5 flex items-center gap-2 cursor-pointer"
          >
            {t('get_started', 'Book Service Now')}
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => setRoleModalOpen(true)}
            className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-cyan-500/30 text-cyan-300 font-bold text-xs uppercase tracking-wider transition cursor-pointer backdrop-blur-sm shadow-[0_0_15px_rgba(34,211,238,0.15)] flex items-center gap-2"
          >
            <Zap className="w-4 h-4" />
            <span>Select Login Portal</span>
          </button>
        </div>

        {/* 3 Dedicated Login Portal Cards */}
        <div className="mt-12 max-w-4xl mx-auto">
          <p className="text-xs font-mono text-slate-400 mb-4 uppercase tracking-wider flex items-center justify-center gap-2">
            <Zap className="w-3.5 h-3.5 text-cyan-400" />
            <span>Separate Portals by Role</span>
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Admin Card */}
            <div className="p-5 rounded-2xl bg-[#090e1a]/80 border border-cyan-500/30 hover:border-cyan-400/60 transition-all flex flex-col justify-between group shadow-xl backdrop-blur-md">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                    <Shield className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    Admin Only
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                  Master Admin Console
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Dispatch workers, review AI diagnosis, set final bills & view analytics.
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-white/5 space-y-2">
                <button
                  type="button"
                  onClick={() => onNavigate('admin/login')}
                  className="w-full py-2 px-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-tight transition flex items-center justify-center gap-1.5 shadow-[0_0_12px_rgba(34,211,238,0.3)] cursor-pointer"
                >
                  <span>Admin Login</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Customer Card */}
            <div className="p-5 rounded-2xl bg-[#090e1a]/80 border border-blue-500/30 hover:border-blue-400/60 transition-all flex flex-col justify-between group shadow-xl backdrop-blur-md">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
                    <User className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                    Customers
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-blue-300 transition-colors">
                  Customer Service Portal
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Book repairs, track live technician arrival & pay verified invoices online.
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-white/5 space-y-2">
                <button
                  type="button"
                  onClick={() => onNavigate('customer/login')}
                  className="w-full py-2 px-3 rounded-xl bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold text-xs uppercase tracking-tight transition flex items-center justify-center gap-1.5 shadow-[0_0_12px_rgba(59,130,246,0.3)] cursor-pointer"
                >
                  <span>Customer Login</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('register')}
                  className="w-full py-1 text-[10px] text-blue-400 hover:text-blue-300 font-mono transition text-center"
                >
                  ✨ New? Register Account
                </button>
              </div>
            </div>

            {/* Worker Card */}
            <div className="p-5 rounded-2xl bg-[#090e1a]/80 border border-purple-500/30 hover:border-purple-400/60 transition-all flex flex-col justify-between group shadow-xl backdrop-blur-md">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                    <Wrench className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    Electricians
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-purple-300 transition-colors">
                  Field Electrician Hub
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Accept jobs, follow GPS navigation, log materials & track wages and attendance.
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-white/5 space-y-2">
                <button
                  type="button"
                  onClick={() => onNavigate('worker/login')}
                  className="w-full py-2 px-3 rounded-xl bg-purple-500 hover:bg-purple-400 text-white font-bold text-xs uppercase tracking-tight transition flex items-center justify-center gap-1.5 shadow-[0_0_12px_rgba(168,85,247,0.3)] cursor-pointer"
                >
                  <span>Worker Login</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visual Lifecycle Timeline */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/10">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Full Service Lifecycle Flow</h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-400">
            From emergency customer request to AI diagnostic, field completion, Admin bill lock, and SMS confirmation.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
          {workflowSteps.map((step) => (
            <div
              key={step.num}
              className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col justify-between hover:border-cyan-500/40 hover:bg-white/[0.08] backdrop-blur-sm transition group shadow-lg"
            >
              <div>
                <span className="text-xs font-mono font-bold text-cyan-400 group-hover:text-cyan-300">{step.num}</span>
                <h4 className="mt-1 text-sm font-bold text-slate-100">{step.title}</h4>
                <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">{step.desc}</p>
              </div>
              <div className="mt-3 w-full h-0.5 bg-white/10 group-hover:bg-gradient-to-r group-hover:from-cyan-400 group-hover:to-blue-500 transition" />
            </div>
          ))}
        </div>
      </section>

      {/* Feature Grid */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/10">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Engineered for Real Electrical Operations</h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-400">
            Everything your electrical contracting business requires to operate smoothly at scale.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((f, idx) => {
            const Icon = f.icon;
            return (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 backdrop-blur-sm shadow-xl transition group"
              >
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-cyan-400 mb-3 shadow-[0_0_10px_rgba(34,211,238,0.2)] group-hover:scale-105 transition-transform">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-white mb-1.5 tracking-tight">{f.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
