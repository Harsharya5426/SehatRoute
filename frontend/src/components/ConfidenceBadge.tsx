import React, { useState } from 'react';
import { Info, CheckCircle2, Clock, Shield, AlertTriangle } from 'lucide-react';
import { ConfidenceBand, EvidenceBreakdown } from '../types';

interface ConfidenceBadgeProps {
  score: number;
  band: ConfidenceBand;
  bandLabel: string;
  breakdown?: EvidenceBreakdown;
  size?: 'sm' | 'md' | 'lg';
}

export const ConfidenceBadge: React.FC<ConfidenceBadgeProps> = ({
  score,
  band,
  bandLabel,
  breakdown,
  size = 'md',
}) => {
  const [showTooltip, setShowTooltip] = useState(false);

  // Band colors
  let badgeColor = 'bg-slate-100 text-slate-700 border-slate-300';
  let dotColor = 'bg-slate-400';

  if (band === 'STRONG_EVIDENCE') {
    badgeColor = 'bg-emerald-50 text-emerald-800 border-emerald-200';
    dotColor = 'bg-emerald-500';
  } else if (band === 'MODERATE_EVIDENCE') {
    badgeColor = 'bg-sky-50 text-sky-800 border-sky-200';
    dotColor = 'bg-sky-500';
  } else if (band === 'LIMITED_EVIDENCE') {
    badgeColor = 'bg-amber-50 text-amber-800 border-amber-200';
    dotColor = 'bg-amber-500';
  } else if (band === 'WEAK_EVIDENCE') {
    badgeColor = 'bg-rose-50 text-rose-800 border-rose-200';
    dotColor = 'bg-rose-500';
  }

  return (
    <div className="relative inline-block">
      <div
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold cursor-pointer select-none transition-shadow ${badgeColor}`}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        onClick={() => setShowTooltip(!showTooltip)}
      >
        <span className={`w-2 h-2 rounded-full ${dotColor} animate-pulse`} />
        <span>{score}/100</span>
        <span className="text-[11px] font-normal opacity-90 hidden sm:inline">• {bandLabel}</span>
        <Info className="w-3.5 h-3.5 opacity-60 ml-0.5 hover:opacity-100" />
      </div>

      {/* Breakdown Tooltip */}
      {showTooltip && breakdown && (
        <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-200 p-3.5 z-50 text-left text-xs text-slate-700">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
            <span className="font-bold text-slate-900">Deterministic Evidence Score</span>
            <span className="text-emerald-700 font-extrabold">{score}/100</span>
          </div>

          <div className="space-y-1.5 text-[11px]">
            <div className="flex justify-between items-center">
              <span className="text-slate-500 flex items-center gap-1">
                <Clock className="w-3 h-3" /> Freshness (35%):
              </span>
              <span className="font-semibold">{breakdown.freshnessScore}/100 ({breakdown.ageHours}h ago)</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-500 flex items-center gap-1">
                <Shield className="w-3 h-3" /> Source Trust (30%):
              </span>
              <span className="font-semibold">{breakdown.sourceTrustScore}/100</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-500 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Confirmation (25%):
              </span>
              <span className="font-semibold">{breakdown.confirmationScore}/100</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-500">Completeness (10%):</span>
              <span className="font-semibold">{breakdown.completenessScore}/100</span>
            </div>
          </div>

          {breakdown.isExpired && (
            <div className="mt-2.5 pt-2 border-t border-rose-100 text-rose-700 flex items-center gap-1.5 text-[11px]">
              <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
              <span>Report validity window expired; score capped at 20.</span>
            </div>
          )}

          {breakdown.isConflicting && (
            <div className="mt-2.5 pt-2 border-t border-amber-100 text-amber-800 flex items-center gap-1.5 text-[11px]">
              <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
              <span>Conflicting reports detected; score capped at 40.</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
