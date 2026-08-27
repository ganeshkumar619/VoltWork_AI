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
  MapPin,
  Globe,
  Radio,
  Building2,
  Factory,
  Home,
  PhoneCall,
  Phone,
} from 'lucide-react';
import { useI18n } from '../lib/i18n.tsx';
import { RoleSelectModal } from '../components/RoleSelectModal.tsx';

interface LandingPageProps {
  onNavigate: (page: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const { t, language } = useI18n();
  const [roleModalOpen, setRoleModalOpen] = useState(false);

  const coverageDetails = {
    primaryArea: 'Mudukkumeendanpatti',
    serviceArea: 'Kovilpatti, Thoothukudi District',
    district: 'Thoothukudi District',
    statePincode: 'Tamilnadu - 628716',
    pincode: '628716',
    coverage: 'Mudukkumeendanpatti and surrounding areas',
    eta: '25-35 minutes',
    activeFleet: '28 Electricians',
    helpline: '24/7 Emergency Helpline: 8925190164',
    phone: '8925190164',
    zones: [
      {
        name: 'Mudukkumeendanpatti',
        type: 'Primary Hub & Command Base',
        pincode: 'PIN 628716',
        status: 'Active Dispatch',
        response: '25-35 mins',
        activeFleet: '10 Electricians',
        focus: 'Domestic & Agricultural Hub',
      },
      {
        name: 'Kovilpatti',
        type: 'Taluk Commercial & Urban Hub',
        pincode: 'PIN 628716',
        status: 'Active Dispatch',
        response: '25-35 mins',
        activeFleet: '12 Electricians',
        focus: 'Commercial & 3-Phase Wiring',
      },
      {
        name: 'Thoothukudi District',
        type: 'Regional Service Jurisdiction',
        pincode: 'Tamil Nadu',
        status: 'Active Dispatch',
        response: '25-35 mins',
        activeFleet: '6 Electricians',
        focus: 'Industrial & Power Grid Repairs',
      },
      {
        name: 'Surrounding Rural Belt',
        type: 'Periphery & Farm Connections',
        pincode: '628716 Zone',
        status: 'Active Dispatch',
        response: '25-35 mins',
        activeFleet: '28 Total Fleet',
        focus: 'Motor Pumps & Transformer Support',
      },
    ],
  };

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

      {/* Hero Section & Role Portals (ACCESS) */}
      <section id="access" className="relative pt-16 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center scroll-mt-20">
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
        <div id="roles" className="mt-12 max-w-4xl mx-auto scroll-mt-24">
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

      {/* PLATFORM / FEATURES SECTION */}
      <section id="platform" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/10 scroll-mt-20">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono uppercase mb-3">
            <Cpu className="w-3.5 h-3.5" />
            <span>Platform Core Capabilities</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Engineered for Real Electrical Operations</h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-400">
            Everything your electrical contracting business requires to operate smoothly, accurately, and at scale.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((f, idx) => {
            const Icon = f.icon;
            return (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-cyan-500/40 backdrop-blur-sm shadow-xl transition group"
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

      {/* WORKFLOW SECTION */}
      <section id="workflow" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/10 scroll-mt-20">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-mono uppercase mb-3">
            <Layers className="w-3.5 h-3.5" />
            <span>Standard Operating Procedure</span>
          </div>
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

      {/* COVERAGE & DISPATCH NETWORK SECTION */}
      <section id="coverage" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/10 scroll-mt-20">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono uppercase mb-3">
            <Radio className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
            <span>SERVICE COVERAGE</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Primary Electrical Service Area</h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-400">
            Dedicated 24/7 electrical dispatch network covering Mudukkumeendanpatti, Kovilpatti, Thoothukudi District, Tamilnadu - 628716.
          </p>
        </div>

        {/* Primary Service Area Main Card */}
        <div className="mb-8 p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-[#090e1a]/95 via-[#0d1527]/95 to-[#090e1a]/95 border border-cyan-500/30 shadow-[0_0_40px_rgba(6,182,212,0.12)] backdrop-blur-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left: Location Hierarchy */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono font-bold tracking-wider uppercase">
                <MapPin className="w-4 h-4" />
                <span>Primary Service Area</span>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  Mudukkumeendanpatti
                </h3>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-base sm:text-lg text-slate-200 font-semibold">
                  <span className="text-cyan-300">Kovilpatti</span>
                  <span className="text-slate-600">•</span>
                  <span className="text-slate-300">Thoothukudi District</span>
                  <span className="text-slate-600">•</span>
                  <span className="text-emerald-400 font-mono">Tamilnadu - 628716</span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-xl">
                Comprehensive electrical operations servicing <strong className="text-slate-200">Mudukkumeendanpatti and surrounding areas</strong> across Kovilpatti Taluk. Rapid response for residential wiring, agricultural pump sets, commercial meters, and 3-phase transformers.
              </p>

              {/* Service Details Badges */}
              <div className="pt-2 flex flex-wrap gap-2 text-xs font-mono">
                <span className="px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/25 text-cyan-300">
                  Service Area: Kovilpatti, Thoothukudi District
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300">
                  PIN Code: 628716
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-blue-500/10 border border-blue-500/25 text-blue-300">
                  Coverage: Mudukkumeendanpatti & Surrounding Areas
                </span>
              </div>
            </div>

            {/* Right: Key Metric Blocks */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between">
                <div className="text-[11px] font-mono text-slate-400 uppercase">Average ETA</div>
                <div className="text-xl sm:text-2xl font-black text-cyan-400 mt-1">25-35 minutes</div>
                <div className="text-[11px] text-slate-400 mt-1">Guaranteed SLA arrival</div>
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between">
                <div className="text-[11px] font-mono text-slate-400 uppercase">Active Fleet</div>
                <div className="text-xl sm:text-2xl font-black text-emerald-400 mt-1">28 Electricians</div>
                <div className="text-[11px] text-slate-400 mt-1">Certified field masters</div>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-cyan-950/40 via-white/5 to-blue-950/20 border border-cyan-500/30 flex flex-col justify-between sm:col-span-2 shadow-lg shadow-cyan-500/10">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono text-cyan-400 uppercase font-bold tracking-wider">
                    EMERGENCY SUPPORT
                  </span>
                  <span className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    Live 24/7
                  </span>
                </div>

                <div className="my-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                      24/7 Emergency Helpline
                    </div>
                    <a
                      href="tel:8925190164"
                      className="text-2xl sm:text-3xl font-black text-white hover:text-cyan-300 transition-colors flex items-center gap-2 mt-0.5 tracking-tight group"
                    >
                      <span className="text-cyan-400">📞</span>
                      <span className="text-cyan-300 font-mono tracking-normal">8925190164</span>
                    </a>
                  </div>

                  <a
                    href="tel:8925190164"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(34,211,238,0.35)] transition cursor-pointer shrink-0 active:scale-95"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>Call: 8925190164</span>
                  </a>
                </div>

                <div className="text-[11px] text-slate-300 border-t border-white/10 pt-2 font-medium">
                  Instant priority dispatch for power outages & short circuits
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Coverage Specific Zones in Mudukkumeendanpatti & Kovilpatti */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {coverageDetails.zones.map((zone, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-gradient-to-b from-[#090e1a]/90 to-[#0d1527]/90 border border-cyan-500/20 hover:border-cyan-400/50 transition-all group backdrop-blur-md shadow-xl"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                  <MapPin className="w-5 h-5" />
                </div>
                <span className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  {zone.status}
                </span>
              </div>

              <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                {zone.name}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">{zone.type}</p>

              <div className="mt-4 pt-3 border-t border-white/10 space-y-1.5 text-[11px] font-mono">
                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-500">PIN / Zone:</span>
                  <span className="text-slate-200">{zone.pincode}</span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-500">Average ETA:</span>
                  <span className="text-cyan-400 font-bold">{zone.response}</span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-500">Fleet Unit:</span>
                  <span className="text-emerald-300 font-semibold">{zone.activeFleet}</span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span className="text-slate-500">Specialization:</span>
                  <span className="text-slate-200 truncate ml-2 text-right">{zone.focus}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Coverage Features & Emergency Dispatch Banner */}
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-cyan-950/40 via-[#0a1020]/90 to-blue-950/40 border border-cyan-500/30 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase font-bold">
              <PhoneCall className="w-4 h-4" />
              <span>24/7 Emergency Dispatch Helpline • 📞 8925190164</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white">Need immediate electrical repairs in Mudukkumeendanpatti or Kovilpatti?</h3>
            <p className="text-xs sm:text-sm text-slate-400 max-w-xl">
              Our automated dispatch system assigns the nearest available certified master electrician across Thoothukudi District within seconds with live GPS tracking.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center md:justify-end gap-3 shrink-0">
            <a
              href="tel:8925190164"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(16,185,129,0.35)] transition flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <Phone className="w-4 h-4" />
              <span>Call: 8925190164</span>
            </a>
            <button
              onClick={() => onNavigate('register')}
              className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(34,211,238,0.4)] transition cursor-pointer"
            >
              Book Service Online
            </button>
            <button
              onClick={() => setRoleModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-bold text-xs uppercase tracking-wider transition cursor-pointer"
            >
              Role Sign In
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

