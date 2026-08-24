import React, { useEffect, useRef } from 'react';
import { MapPin, Navigation, Compass, ExternalLink, ShieldCheck, Zap } from 'lucide-react';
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
  customerAddress = 'Customer Site Location',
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
    let scanAngle = 0;

    const render = () => {
      const w = (canvas.width = canvas.parentElement?.clientWidth || 500);
      const h = (canvas.height = parseInt(height) || 320);

      // Deep Midnight Canvas Background
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, w, h);

      // Tech Grid background
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.6)';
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

      // Customer Position (Blue Marker)
      const custX = hasWorkerLocation ? w * 0.7 : w * 0.5;
      const custY = h * 0.5;

      // Customer Blue Halo & Beacon
      ctx.fillStyle = 'rgba(14, 165, 233, 0.12)';
      ctx.beginPath();
      ctx.arc(custX, custY, 28, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(custX, custY, 9, 0, Math.PI * 2);
      ctx.fillStyle = '#0ea5e9';
      ctx.fill();
      ctx.stroke();

      // Customer Inner White Dot
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(custX, custY, 3, 0, Math.PI * 2);
      ctx.fill();

      // Label
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Job Site (Customer)', custX, custY + 24);

      // If worker is active and sharing location (Green Marker)
      if (hasWorkerLocation) {
        // Worker Position (Relative offset on canvas based on lat/lng delta)
        const dLat = (workerLat! - customerLat) * 3500;
        const dLng = (workerLng! - customerLng) * 3500;
        const workX = Math.max(50, Math.min(w - 50, w * 0.3 + dLng));
        const workY = Math.max(50, Math.min(h - 50, h * 0.5 - dLat));

        // Animated Connecting Line
        ctx.strokeStyle = 'rgba(34, 197, 94, 0.4)';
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
        ctx.fillRect(midX - 38, midY - 12, 76, 24);
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 1;
        ctx.strokeRect(midX - 38, midY - 12, 76, 24);

        ctx.fillStyle = '#22c55e';
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${distanceKm} km away`, midX, midY + 4);

        // Worker pulsing green radar waves
        pulseRadius = (pulseRadius + 0.6) % 35;
        ctx.strokeStyle = `rgba(34, 197, 94, ${1 - pulseRadius / 35})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(workX, workY, pulseRadius + 8, 0, Math.PI * 2);
        ctx.stroke();

        // Worker Green Marker
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.arc(workX, workY, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Lightning icon inside worker marker
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(workX, workY, 3.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#4ade80';
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${workerName} ⚡`, workX, workY + 24);
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [customerLat, customerLng, workerLat, workerLng, workerName, hasWorkerLocation, height, distanceKm]);

  const googleMapsUrl = hasWorkerLocation
    ? `https://www.google.com/maps/dir/?api=1&origin=${workerLat},${workerLng}&destination=${customerLat},${customerLng}`
    : `https://www.google.com/maps/dir/?api=1&destination=${customerLat},${customerLng}`;

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-950 overflow-hidden shadow-2xl relative">
      {/* Map Header Status */}
      <div className="p-3 bg-zinc-900/90 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-cyan-400 animate-spin" style={{ animationDuration: '10s' }} />
          <span className="font-bold text-zinc-200 uppercase tracking-wider text-[11px]">Live GPS Dispatch Radar</span>
          {hasWorkerLocation ? (
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-bold text-[10px] flex items-center gap-1.5 shadow-[0_0_8px_rgba(16,185,129,0.3)]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Technician Live ({distanceKm} km)
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 text-[10px]">
              Customer GPS Locked
            </span>
          )}
        </div>

        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 text-xs font-black shadow-lg shadow-cyan-500/20 transition"
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>Navigate in Google Maps</span>
          <ExternalLink className="w-3 h-3 ml-0.5" />
        </a>
      </div>

      {/* Canvas vector interactive map */}
      <div className="relative w-full" style={{ height }}>
        <canvas ref={canvasRef} className="w-full h-full block" />

        {/* Floating coordinate pill */}
        <div className="absolute bottom-3 left-3 bg-zinc-900/90 backdrop-blur-md border border-zinc-800 rounded-xl p-2.5 text-[11px] text-zinc-400 shadow-xl max-w-[260px]">
          <div className="flex items-center gap-1.5 text-zinc-200 font-bold mb-0.5">
            <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span className="truncate">{customerAddress}</span>
          </div>
          <div className="font-mono text-[10px] text-cyan-400">
            GPS: {customerLat.toFixed(4)}, {customerLng.toFixed(4)}
          </div>
          {locationUpdatedAt && (
            <div className="text-[10px] text-zinc-500 mt-0.5 font-mono">
              Updated: {formatDateTime(locationUpdatedAt)}
            </div>
          )}
        </div>

        <div className="absolute top-3 right-3 bg-zinc-900/90 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] text-zinc-300 flex items-center gap-1.5 border border-zinc-800 font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          Live Geolocation Tracking
        </div>
      </div>
    </div>
  );
};
