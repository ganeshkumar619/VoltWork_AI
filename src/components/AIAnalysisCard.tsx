import React from 'react';
import { Sparkles, ShieldAlert, Wrench, AlertTriangle, Layers, Tag, CheckSquare } from 'lucide-react';
import type { AIAnalysisResult } from '../types/index.ts';
import { PriorityBadge } from './StatusBadge.tsx';
import { formatCurrency } from '../lib/formatters.ts';
import { useI18n } from '../lib/i18n.tsx';

interface AIAnalysisCardProps {
  analysis?: AIAnalysisResult;
  onApplyCategory?: (category: string) => void;
  isAdminView?: boolean;
}

export const AIAnalysisCard: React.FC<AIAnalysisCardProps> = ({ analysis, onApplyCategory, isAdminView }) => {
  const { t } = useI18n();

  if (!analysis) return null;

  return (
    <div className="rounded-xl border border-cyan-500/30 bg-gradient-to-br from-cyan-950/20 via-zinc-900 to-purple-950/20 p-5 shadow-lg relative overflow-hidden">
      {/* Decorative top accent */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500" />

      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white tracking-wide flex items-center gap-2">
              VoltWork AI Technical Analysis
              <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono">
                Gemini 3.7 Engine
              </span>
            </h4>
            <p className="text-xs text-zinc-400">Automated electrical diagnosis and workforce recommendation</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <PriorityBadge priority={analysis.priority} size="sm" />
          <span className="text-xs px-2.5 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 font-medium">
            {analysis.estimatedComplexity} Complexity
          </span>
        </div>
      </div>

      {/* Safety Warning if present */}
      {analysis.safetyWarning && (
        <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 flex items-start gap-2.5 text-rose-300 text-xs">
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
          <div>
            <strong className="font-semibold block text-rose-200">Safety Notice:</strong>
            {analysis.safetyWarning}
          </div>
        </div>
      )}

      {/* Technical Breakdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="space-y-2.5">
          <div className="p-2.5 rounded-lg bg-zinc-900/80 border border-zinc-800">
            <span className="text-zinc-400 block text-[11px] mb-0.5">Identified Issue:</span>
            <p className="text-zinc-200 font-medium">{analysis.possibleIssue}</p>
          </div>

          <div className="flex items-center justify-between p-2.5 rounded-lg bg-zinc-900/80 border border-zinc-800">
            <span className="text-zinc-400">Detected Category:</span>
            <span className="font-semibold text-cyan-300">{analysis.serviceCategory}</span>
          </div>

          <div className="flex items-center justify-between p-2.5 rounded-lg bg-zinc-900/80 border border-zinc-800">
            <span className="text-zinc-400">Required Skillset:</span>
            <span className="font-semibold text-zinc-200">{analysis.requiredSkill}</span>
          </div>
        </div>

        <div className="space-y-2.5">
          {analysis.estimatedPriceRange && (
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-zinc-900/80 border border-zinc-800">
              <span className="text-zinc-400">Reference Cost Range:</span>
              <span className="font-semibold text-emerald-400">
                {formatCurrency(analysis.estimatedPriceRange.min)} - {formatCurrency(analysis.estimatedPriceRange.max)}
              </span>
            </div>
          )}

          {/* Suggested Materials */}
          {analysis.suggestedMaterials && analysis.suggestedMaterials.length > 0 && (
            <div className="p-2.5 rounded-lg bg-zinc-900/80 border border-zinc-800">
              <span className="text-zinc-400 block text-[11px] mb-1.5 flex items-center gap-1">
                <Wrench className="w-3 h-3 text-cyan-400" />
                Recommended Materials / Spares:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {analysis.suggestedMaterials.map((mat, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-300 text-[11px]"
                  >
                    {mat}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Diagnostic Steps */}
      {analysis.diagnosticPoints && analysis.diagnosticPoints.length > 0 && (
        <div className="mt-3 pt-3 border-t border-zinc-800/80">
          <span className="text-zinc-400 text-[11px] font-medium block mb-1.5">Key Diagnostic Checklist:</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-zinc-300">
            {analysis.diagnosticPoints.map((point, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <CheckSquare className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {isAdminView && onApplyCategory && (
        <div className="mt-4 pt-3 border-t border-zinc-800 flex justify-end">
          <button
            type="button"
            onClick={() => onApplyCategory(analysis.serviceCategory)}
            className="px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 text-xs font-medium border border-cyan-500/40 transition flex items-center gap-1.5"
          >
            Apply Suggested Category ({analysis.serviceCategory})
          </button>
        </div>
      )}
    </div>
  );
};
