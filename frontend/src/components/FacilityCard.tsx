import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Clock,
  ArrowRight,
  ShieldCheck,
  CheckCircle,
  AlertOctagon,
  HelpCircle,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SearchResultItem } from '../types';
import { ConfidenceBadge } from './ConfidenceBadge';
import { translations, Language } from '../i18n';
import { speakText, stopSpeaking } from '../utils/speech';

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
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Status Styling
  let statusBadgeStyle = 'bg-slate-100 text-slate-800 border-slate-200';
  let trafficDot = 'bg-slate-400';
  let StatusIcon = HelpCircle;

  if (item.status === 'AVAILABLE') {
    statusBadgeStyle = 'bg-emerald-50 text-emerald-800 border-emerald-300';
    trafficDot = 'bg-emerald-500';
    StatusIcon = CheckCircle;
  } else if (item.status === 'LIMITED') {
    statusBadgeStyle = 'bg-amber-50 text-amber-800 border-amber-300';
    trafficDot = 'bg-amber-500';
    StatusIcon = CheckCircle;
  } else if (item.status === 'UNAVAILABLE') {
    statusBadgeStyle = 'bg-rose-50 text-rose-800 border-rose-300';
    trafficDot = 'bg-rose-500';
    StatusIcon = AlertOctagon;
  }

  // Voice narration text
  const handleListen = () => {
    if (isPlayingAudio) {
      stopSpeaking();
      setIsPlayingAudio(false);
      return;
    }

    const narration =
      lang === 'hi'
        ? `${item.facilityName}। ${item.city}। ${item.serviceName} की स्थिति है ${item.status === 'AVAILABLE' ? 'उपलब्ध' : item.status === 'LIMITED' ? 'सीमित' : 'उपलब्ध नहीं'}। भरोसा स्कोर है ${item.confidenceScore}। निकलने से पहले फोन करें ${item.phone}।`
        : `${item.facilityName} in ${item.city}. ${item.serviceName} status is ${item.status}. Confidence score is ${item.confidenceScore} out of 100. Call before travelling at ${item.phone}.`;

    setIsPlayingAudio(true);
    speakText(narration, lang);
    setTimeout(() => setIsPlayingAudio(false), 9000);
  };

  return (
    <div className="bg-white rounded-2xl border-2 border-slate-200/90 shadow-sm hover:shadow-lg transition-all p-5 flex flex-col justify-between">
      
      {/* Top Header: Facility Type & Confidence Score */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5">
            <span className={`w-3 h-3 rounded-full ${trafficDot} ring-2 ring-white shadow-sm`} />
            <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
              {item.facilityType}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Audio narration button */}
            <button
              onClick={handleListen}
              title={isPlayingAudio ? 'Stop Voice' : 'Listen Status in Voice'}
              className="p-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-semibold flex items-center gap-1 transition-colors"
            >
              {isPlayingAudio ? <VolumeX className="w-3.5 h-3.5 text-rose-600" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span className="text-[10px] hidden sm:inline">{t.results.listenVoice}</span>
            </button>

            <ConfidenceBadge
              score={item.confidenceScore}
              band={item.confidenceBand}
              bandLabel={item.confidenceBandLabel}
              breakdown={item.evidenceBreakdown}
            />
          </div>
        </div>

        {/* Facility Name & Location */}
        <h3
          className="text-lg font-extrabold text-slate-900 tracking-tight mb-1 hover:text-teal-800 cursor-pointer"
          onClick={() => onOpenModal(item)}
        >
          {item.facilityName}
        </h3>

        <div className="flex items-center gap-1.5 text-xs text-slate-600 mb-3.5">
          <MapPin className="w-3.5 h-3.5 text-teal-700 flex-shrink-0" />
          <span className="truncate">{item.addressLabel}</span>
          {item.distanceKm !== null && item.distanceKm !== undefined ? (
            <span className="text-teal-800 font-bold bg-teal-50 px-1.5 py-0.5 rounded border border-teal-200 flex-shrink-0">
              {item.distanceKm} km
            </span>
          ) : (
            <span className="text-slate-400 text-[11px] flex-shrink-0">• {t.results.distanceApprox}</span>
          )}
        </div>

        {/* Service and Reported Status Row */}
        <div className="bg-slate-50/90 rounded-xl p-3.5 border border-slate-200 mb-3.5">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-bold text-slate-900 text-sm">{item.serviceName}</span>
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold border shadow-xs ${statusBadgeStyle}`}>
              <StatusIcon className="w-3.5 h-3.5" />
              {item.statusLabel}
            </span>
          </div>

          {item.note && (
            <div className="text-xs text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200 mt-1 leading-relaxed">
              <span className="font-bold text-slate-800 block text-[11px] mb-0.5">आज की सूचना / Notice:</span>
              "{item.note}"
            </div>
          )}

          {/* Evidence Metadata */}
          <div className="mt-2.5 pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between text-[11px] text-slate-500">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-400" />
              {item.evidenceBreakdown
                ? `${item.evidenceBreakdown.ageHours} ${t.results.hoursAgo}`
                : new Date(item.reportedAt).toLocaleDateString()}
            </span>
            <span className="flex items-center gap-1 font-medium text-slate-700">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-700" />
              {item.sourceTypeLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Primary Action: Direct Dial Phone Button */}
      <div className="space-y-2 pt-2 border-t border-slate-100">
        <a
          href={`tel:${item.phone.replace(/[^0-9]/g, '')}`}
          className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-sm shadow-emerald-700/20 active:scale-[0.98]"
        >
          <Phone className="w-4 h-4" />
          <span>{t.results.callFacilityNow}: {item.phone}</span>
        </a>

        {/* Secondary Actions */}
        <div className="flex items-center gap-2">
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

    </div>
  );
};
