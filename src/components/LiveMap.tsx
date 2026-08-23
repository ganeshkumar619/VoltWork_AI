import React, { useEffect, useRef } from 'react';
import { MapPin, Navigation, Compass, ExternalLink, ShieldCheck } from 'lucide-react';
import { formatDateTime } from '../lib/formatters.ts';

interface LiveMapProps {
  customerLat?: number;
  customerLng?: number;
  customerAddress?: string;
  workerLat?: number;
  workerLng?: number;
  workerName?: string;
  isWorkerSharingLocation?: boolean;
  locationUpdatedAt?: string;
  height?: string;
}

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
}

export const LiveMap: React.FC<LiveMapProps> = ({
  customerLat = 13.0827,
  customerLng = 80.2707,
  customerAddress = 'Customer Location',
  workerLat,
  workerLng,
  workerName = 'Field Electrician',
  isWorkerSharingLocation = false,
  locationUpdatedAt,
  height = '320px',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const hasWorkerLocation = workerLat !== undefined && workerLng !== undefined;
  const distanceKm = hasWorkerLocation ? calculateDistance(customerLat, customerLng, workerLat!, workerLng!) : null;

  // Render high-tech vector radar map onto canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let pulseRadius = 0;

    const render = () => {
      const w = (canvas.width = canvas.parentElement?.clientWidth || 500);
      const h = (canvas.height = parseInt(height) || 320);

      // Deep Midnight Canvas Background
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, w, h);

      // Grid lines
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.4)';
      ctx.lineWidth = 1;

      const gridSize = 40;
      for (let x = 0; x < w; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Customer Position (Fixed near center right)
      const custX = w * 0.65;
      const custY = h * 0.5;

      // Customer Circle & Marker
      ctx.fillStyle = 'rgba(6, 182, 212, 0.15)';
      ctx.beginPath();
      ctx.arc(custX, custY, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(custX, custY, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#0891b2';
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f1f5f9';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Job Site (Customer)', custX, custY + 22);

      // If worker is active and sharing location
      if (hasWorkerLocation) {
        // Worker Position (Relative offset on canvas based on lat/lng delta)
        const dLat = (workerLat! - customerLat) * 3000;
        const dLng = (workerLng! - customerLng) * 3000;
        const workX = Math.max(40, Math.min(w - 40, w * 0.35 + dLng));
        const workY = Math.max(40, Math.min(h - 40, h * 0.5 - dLat));

        // Animated Connecting Line
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(workX, workY);
        ctx.lineTo(custX, custY);
        ctx.stroke();
        ctx.setLineDash([]); // Reset

        // Distance Tag midway
        const midX = (workX + custX) / 2;
        const midY = (workY + custY) / 2;

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(midX - 35, midY - 12, 70, 24);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1;
        ctx.strokeRect(midX - 35, midY - 12, 70, 24);

        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${distanceKm} km`, midX, midY + 4);

        // Worker pulsing radar wave
        pulseRadius = (pulseRadius + 0.5) % 30;
        ctx.strokeStyle = `rgba(168, 85, 247, ${1 - pulseRadius / 30})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(workX, workY, pulseRadius + 10, 0, Math.PI * 2);
        ctx.stroke();

        // Worker Marker
        ctx.fillStyle = '#a855f7';
        ctx.beginPath();
        ctx.arc(workX, workY, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#f3e8ff';
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${workerName} ⚡`, workX, workY + 22);
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [customerLat, customerLng, workerLat, workerLng, workerName, hasWorkerLocation, height, distanceKm]);

  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${customerLat},${customerLng}`;

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm overflow-hidden shadow-2xl relative">
      {/* Map Header Status */}
      <div className="p-3 bg-white/5 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-cyan-400 animate-spin" style={{ animationDuration: '8s' }} />
          <span className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">Live GPS Dispatch Radar</span>
          {hasWorkerLocation ? (
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-bold text-[10px] flex items-center gap-1.5 shadow-[0_0_8px_rgba(16,185,129,0.3)]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Technician Live ({distanceKm} km away)
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-slate-400 text-[10px]">
              Customer Location Set
            </span>
          )}
        </div>

        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 text-xs font-bold border border-cyan-500/40 transition shadow-[0_0_8px_rgba(34,211,238,0.2)]"
        >
          <Navigation className="w-3.5 h-3.5" />
          Navigate to Site
          <ExternalLink className="w-3 h-3 ml-0.5" />
        </a>
      </div>

      {/* Canvas vector interactive map */}
      <div className="relative w-full" style={{ height }}>
        <canvas ref={canvasRef} className="w-full h-full block" />

        {/* Floating coordinate pill */}
        <div className="absolute bottom-3 left-3 bg-slate-900/90 backdrop-blur-md border border-white/10 rounded-xl p-2.5 text-[11px] text-slate-400 shadow-xl">
          <div className="flex items-center gap-1.5 text-slate-200 font-bold mb-0.5">
            <MapPin className="w-3.5 h-3.5 text-cyan-400" />
            <span className="truncate max-w-[200px]">{customerAddress}</span>
          </div>
          <div className="font-mono text-[10px]">
            GPS: {customerLat.toFixed(4)}, {customerLng.toFixed(4)}
          </div>
          {locationUpdatedAt && (
            <div className="text-[10px] text-slate-500 mt-0.5 font-mono">
              Updated: {formatDateTime(locationUpdatedAt)}
            </div>
          )}
        </div>

        <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] text-slate-300 flex items-center gap-1.5 border border-white/10 font-medium">
          <ShieldCheck className="w-3 h-3 text-emerald-400" />
          Consent-Based Tracking Active
        </div>
      </div>
    </div>
  );
};
