import React from 'react';
import { MapPin, Phone, Clock, ArrowRight, ShieldCheck, CheckCircle, AlertOctagon, HelpCircle } from 'lucide-react';
import { SearchResultItem } from '../types';
import { ConfidenceBadge } from './ConfidenceBadge';
import { translations, Language } from '../i18n';

interface FacilityCardProps {
  item: SearchResultItem;
  lang: Language;
  onOpenModal: (item: SearchResultItem) => void;
  onPlanJourney: (item: SearchResultItem) => void;
}

export const FacilityCard: React.FC<FacilityCardProps> = ({
  item,
  lang,
  onOpenModal,
  onPlanJourney,
}) => {
  const t = translations[lang];

  // Status Styling
  let statusBadgeStyle = 'bg-slate-100 text-slate-800 border-slate-200';
  let StatusIcon = HelpCircle;

  if (item.status === 'AVAILABLE') {
    statusBadgeStyle = 'bg-teal-50 text-teal-800 border-teal-200';
    StatusIcon = CheckCircle;
  } else if (item.status === 'LIMITED') {
    statusBadgeStyle = 'bg-amber-50 text-amber-800 border-amber-200';
    StatusIcon = CheckCircle;
  } else if (item.status === 'UNAVAILABLE') {
    statusBadgeStyle = 'bg-rose-50 text-rose-800 border-rose-200';
    StatusIcon = AlertOctagon;
  }

  // Format hours ago
  let hoursText = '';
  if (item.evidenceBreakdown) {
    hoursText = `${item.evidenceBreakdown.ageHours} ${t.results.hoursAgo}`;
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all p-5 flex flex-col justify-between">
      
      {/* Top Header: Facility Type & Confidence Score */}
      <div>
        <div className="flex items-center justify-between gap-3 mb-2.5">
          <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
            {item.facilityType}
          </span>
          <ConfidenceBadge
            score={item.confidenceScore}
            band={item.confidenceBand}
            bandLabel={item.confidenceBandLabel}
            breakdown={item.evidenceBreakdown}
          />
        </div>

        {/* Facility Name & Location */}
        <h3 className="text-base font-bold text-slate-900 tracking-tight mb-1 hover:text-teal-800 cursor-pointer" onClick={() => onOpenModal(item)}>
          {item.facilityName}
        </h3>

        <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-3.5">
          <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
          <span className="truncate">{item.addressLabel}</span>
          {item.distanceKm !== null && item.distanceKm !== undefined ? (
            <span className="text-teal-700 font-semibold">• {item.distanceKm} km</span>
          ) : (
            <span className="text-slate-400 text-[11px]">• Distance approx</span>
          )}
        </div>

        {/* Service and Reported Status Row */}
        <div className="bg-slate-50/80 rounded-xl p-3 border border-slate-100 mb-3">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-semibold text-slate-700">{item.serviceName}</span>
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border ${statusBadgeStyle}`}>
              <StatusIcon className="w-3 h-3" />
              {item.statusLabel}
            </span>
          </div>

          {item.note && (
            <p className="text-[11px] text-slate-600 italic bg-white/70 p-2 rounded-lg border border-slate-200/60 mt-1">
              "{item.note}"
            </p>
          )}

          {/* Evidence Metadata */}
          <div className="mt-2 pt-2 border-t border-slate-200/60 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-400" />
              {hoursText || new Date(item.reportedAt).toLocaleDateString()}
            </span>
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-teal-600" />
              {item.sourceTypeLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Card Actions */}
      <div className="flex items-center gap-2 pt-2 border-t border-slate-100 mt-2">
        <button
          onClick={() => onOpenModal(item)}
          className="flex-1 py-2 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors"
        >
          {t.results.viewDetails}
        </button>

        <button
          onClick={() => onPlanJourney(item)}
          className="flex-1 py-2 px-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1 shadow-sm shadow-teal-700/20"
        >
          <span>{t.results.addToJourney}</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

    </div>
  );
};
