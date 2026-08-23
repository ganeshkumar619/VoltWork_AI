import React, { useState, useEffect } from 'react';
import {
  Zap,
  Sparkles,
  MapPin,
  Navigation,
  Calendar,
  Clock,
  Camera,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { apiRequest } from '../../lib/api.ts';
import { AIAnalysisCard } from '../../components/AIAnalysisCard.tsx';
import { useAuth } from '../../lib/auth.tsx';
import { useI18n } from '../../lib/i18n.tsx';
import type { AIAnalysisResult, ServiceCategory } from '../../types/index.ts';

interface NewRequestPageProps {
  onSuccess: (jobId: string) => void;
  onCancel: () => void;
}

export const NewRequestPage: React.FC<NewRequestPageProps> = ({ onSuccess, onCancel }) => {
  const { user, customerProfile } = useAuth();
  const { t } = useI18n();

  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [category, setCategory] = useState('Fan Repair');
  const [problemDescription, setProblemDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'emergency'>('medium');
  const [address, setAddress] = useState(customerProfile?.address || 'Chennai, Tamil Nadu');
  const [latitude, setLatitude] = useState(customerProfile?.latitude || 13.0827);
  const [longitude, setLongitude] = useState(customerProfile?.longitude || 80.2707);
  const [preferredDate, setPreferredDate] = useState(new Date().toISOString().split('T')[0]);
  const [preferredTime, setPreferredTime] = useState('10:00 AM');
  const [photos, setPhotos] = useState<string[]>([]);

  // AI Diagnostic State
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisResult | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [geoStatus, setGeoStatus] = useState<'idle' | 'detecting' | 'detected' | 'error'>('idle');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    apiRequest('/api/categories').then((cats) => {
      if (Array.isArray(cats) && cats.length > 0) {
        setCategories(cats);
        setCategory(cats[0].name);
      }
    });
  }, []);

  // Run AI Problem Analysis using server Gemini API
  const handleRunAiAnalysis = async () => {
    if (!problemDescription.trim()) {
      setErrorMsg('Please describe the electrical issue first to run AI diagnosis.');
      return;
    }

    setAnalyzing(true);
    setErrorMsg('');

    try {
      const result = await apiRequest('/api/ai/analyze-problem', {
        method: 'POST',
        body: JSON.stringify({
          description: problemDescription,
          categoryHint: category,
        }),
      });

      setAiAnalysis(result);
      if (result.serviceCategory) {
        setCategory(result.serviceCategory);
      }
      if (result.priority) {
        setPriority(result.priority);
      }
    } catch (err: any) {
      console.warn('AI analysis failed:', err);
    } finally {
      setAnalyzing(false);
    }
  };

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('error');
      return;
    }

    setGeoStatus('detecting');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(Number(pos.coords.latitude.toFixed(6)));
        setLongitude(Number(pos.coords.longitude.toFixed(6)));
        setGeoStatus('detected');
      },
      () => setGeoStatus('error'),
      { timeout: 8000, enableHighAccuracy: true }
    );
  };

  const handleAddSamplePhoto = () => {
    // Add realistic electrical fault sample photo
    const samplePhotos = [
      'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=500&auto=format&fit=crop&q=60',
      'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=500&auto=format&fit=crop&q=60',
      'https://images.unsplash.com/photo-1544725176-7c40e5a71c5e?w=500&auto=format&fit=crop&q=60',
    ];
    const pick = samplePhotos[photos.length % samplePhotos.length];
    setPhotos([...photos, pick]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!problemDescription.trim()) {
      setErrorMsg('Please provide a problem description.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      const newJob = await apiRequest('/api/jobs', {
        method: 'POST',
        body: JSON.stringify({
          category,
          problemDescription,
          priority,
          address,
          latitude,
          longitude,
          preferredSchedule: `${preferredDate} ${preferredTime}`,
          customerPhotos: photos,
          aiAnalysis,
        }),
      });

      onSuccess(newJob.id);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit service request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold mb-2">
          <Zap className="w-3.5 h-3.5" />
          <span>VoltWork AI Rapid Dispatch</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">Book Electrical Service</h1>
        <p className="text-xs sm:text-sm text-zinc-400 mt-1">
          Provide problem details to get real-time AI safety analysis & certified electrician assignment
        </p>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Category & Priority Grid */}
        <div className="p-6 rounded-3xl bg-zinc-900/80 border border-zinc-800 space-y-4">
          <h3 className="text-sm font-bold text-white">1. Service Category & Urgency</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Electrical Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-cyan-500"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name} ({c.nameTa})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Priority Level</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-cyan-500"
              >
                <option value="low">Low Priority (Routine check / installation)</option>
                <option value="medium">Medium Priority (Standard repair)</option>
                <option value="high">High Priority (Main appliance down / no power in room)</option>
                <option value="emergency">⚡ Emergency (Sparking / Burning Smell / Shock Risk)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Problem Description & AI Diagnosis Trigger */}
        <div className="p-6 rounded-3xl bg-zinc-900/80 border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">2. Problem Description & AI Technical Analysis</h3>
            <button
              type="button"
              onClick={handleRunAiAnalysis}
              disabled={analyzing || !problemDescription.trim()}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 disabled:opacity-50 text-zinc-950 text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-cyan-500/20"
            >
              {analyzing ? (
                <span className="w-3.5 h-3.5 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-zinc-950" />
              )}
              Run AI Diagnostic (Gemini 3.7)
            </button>
          </div>

          <div>
            <textarea
              rows={4}
              required
              value={problemDescription}
              onChange={(e) => setProblemDescription(e.target.value)}
              placeholder="Describe the issue clearly. E.g. Master bedroom ceiling fan running very slowly with humming sound, or MCB tripping immediately whenever the AC is turned on..."
              className="w-full px-4 py-3 rounded-2xl bg-zinc-950 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-500 leading-relaxed resize-none"
            />
          </div>

          {/* Render Gemini AI Diagnostic card if generated */}
          {aiAnalysis && (
            <div className="mt-2">
              <AIAnalysisCard analysis={aiAnalysis} />
            </div>
          )}
        </div>

        {/* Service Address & GPS Coordinates */}
        <div className="p-6 rounded-3xl bg-zinc-900/80 border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">3. Service Location & Schedule</h3>
            <button
              type="button"
              onClick={detectLocation}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1"
            >
              <Navigation className="w-3.5 h-3.5" />
              {geoStatus === 'detecting'
                ? 'Detecting GPS...'
                : geoStatus === 'detected'
                ? 'GPS Coordinates Captured ✓'
                : 'Auto-Detect Live GPS'}
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Property Service Address</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Door No, Street Name, Landmark, City"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Preferred Date</label>
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Preferred Time Slot</label>
                <select
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value="Immediate Emergency">Immediate Emergency (Next available tech)</option>
                  <option value="09:00 AM - 12:00 PM">Morning (09:00 AM - 12:00 PM)</option>
                  <option value="01:00 PM - 04:00 PM">Afternoon (01:00 PM - 04:00 PM)</option>
                  <option value="04:00 PM - 07:00 PM">Evening (04:00 PM - 07:00 PM)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Photos Attachment */}
        <div className="p-6 rounded-3xl bg-zinc-900/80 border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">4. Photos of Fault / Switchboard (Optional)</h3>
              <p className="text-xs text-zinc-400">Helps the technician bring the right spare parts</p>
            </div>
            <button
              type="button"
              onClick={handleAddSamplePhoto}
              className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <Camera className="w-3.5 h-3.5 text-cyan-400" />
              + Attach Photo
            </button>
          </div>

          {photos.length > 0 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {photos.map((url, idx) => (
                <div key={idx} className="relative group shrink-0">
                  <img
                    src={url}
                    alt="Fault"
                    className="w-24 h-24 object-cover rounded-xl border border-zinc-700"
                  />
                  <button
                    type="button"
                    onClick={() => setPhotos(photos.filter((_, i) => i !== idx))}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] flex items-center justify-center font-bold"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-4 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-3 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-bold transition"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="px-8 py-3 rounded-2xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-zinc-950 text-xs font-black shadow-xl shadow-cyan-500/25 transition flex items-center gap-2"
          >
            {submitting ? (
              <span className="w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
            ) : (
              <Zap className="w-4 h-4" />
            )}
            Submit Service Request
          </button>
        </div>
      </form>
    </div>
  );
};
