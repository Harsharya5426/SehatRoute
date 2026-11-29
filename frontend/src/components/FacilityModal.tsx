import React, { useState } from 'react';
import {
  X,
  Phone,
  MapPin,
  Clock,
  ShieldCheck,
  CheckSquare,
  AlertTriangle,
  ArrowRight,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SearchResultItem } from '../types';
import { ConfidenceBadge } from './ConfidenceBadge';
import { translations, Language } from '../i18n';
import { speakText, stopSpeaking } from '../utils/speech';

interface FacilityModalProps {
  item: SearchResultItem | null;
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  onStartJourney: (item: SearchResultItem) => void;
}

export const FacilityModal: React.FC<FacilityModalProps> = ({
  item,
  isOpen,
  onClose,
  lang,
  onStartJourney,
}) => {
  const t = translations[lang];
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  if (!isOpen || !item) return null;

  const handleListen = () => {
    if (isPlayingAudio) {
      stopSpeaking();
      setIsPlayingAudio(false);
      return;
    }

    const narration =
      lang === 'hi'
        ? `${item.facilityName}। पता: ${item.addressLabel}। फोन नंबर: ${item.phone}। जांच: ${item.serviceName}। रिपोर्ट स्थिति: ${item.status === 'AVAILABLE' ? 'उपलब्ध' : 'सीमित या उपलब्ध नहीं'}। निकलने से पहले फोन करें।`
        : `${item.facilityName}. Address: ${item.addressLabel}. Phone: ${item.phone}. Service: ${item.serviceName}. Status is ${item.status}. Please call before travelling.`;

    setIsPlayingAudio(true);
    speakText(narration, lang);
    setTimeout(() => setIsPlayingAudio(false), 9000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border-2 border-slate-200 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 relative">
        
        {/* Close Button */}
        <button
          onClick={() => {
            stopSpeaking();
            onClose();
          }}
          className="absolute right-4 top-4 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Facility Header */}
        <div className="mb-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
              {item.facilityType}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleListen}
                className="p-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-bold flex items-center gap-1"
              >
                {isPlayingAudio ? <VolumeX className="w-4 h-4 text-rose-600" /> : <Volume2 className="w-4 h-4 text-teal-700" />}
                <span className="text-[11px]">{t.results.listenVoice}</span>
              </button>
              <ConfidenceBadge
                score={item.confidenceScore}
                band={item.confidenceBand}
                bandLabel={item.confidenceBandLabel}
                breakdown={item.evidenceBreakdown}
              />
            </div>
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight leading-snug">
            {item.facilityName}
          </h2>
          <p className="text-xs text-slate-600 flex items-center gap-1 mt-1 font-medium">
            <MapPin className="w-4 h-4 text-teal-700 flex-shrink-0" />
            <span>{item.addressLabel} • {item.city}, {item.state}</span>
          </p>
        </div>

        {/* Call Hospital Dial Button */}
        <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-4 mb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <div className="font-extrabold text-emerald-950 text-sm flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-emerald-700 animate-pulse" />
              <span>{lang === 'hi' ? 'सीधे अस्पताल में फोन मिलाएं:' : 'Direct Hospital Telephone:'}</span>
            </div>
            <div className="text-xs text-emerald-800 font-semibold mt-0.5">{item.phone}</div>
          </div>

          <a
            href={`tel:${item.phone.replace(/[^0-9]/g, '')}`}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-md shadow-emerald-700/20 flex items-center justify-center gap-2"
          >
            <Phone className="w-4 h-4" />
            <span>{lang === 'hi' ? 'कॉल लगाएं' : 'Call Facility'}</span>
          </a>
        </div>

        {/* Service Evidence Breakdown */}
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 mb-5 text-xs">
          <h4 className="font-extrabold text-slate-900 text-sm mb-3">
            {lang === 'hi' ? 'जांच व सेवा का विवरण' : 'Service Verification Evidence'}
          </h4>
          <div className="grid grid-cols-2 gap-3 text-slate-700 mb-3">
            <div className="bg-white p-2.5 rounded-xl border border-slate-200">
              <span className="text-slate-400 block text-[11px] font-semibold">Service</span>
              <span className="font-extrabold text-slate-900">{item.serviceName}</span>
            </div>
            <div className="bg-white p-2.5 rounded-xl border border-slate-200">
              <span className="text-slate-400 block text-[11px] font-semibold">Reported Status</span>
              <span className="font-extrabold text-teal-800">{item.statusLabel}</span>
            </div>
            <div className="bg-white p-2.5 rounded-xl border border-slate-200">
              <span className="text-slate-400 block text-[11px] font-semibold">Source</span>
              <span className="font-bold text-slate-800">{item.sourceTypeLabel}</span>
            </div>
            <div className="bg-white p-2.5 rounded-xl border border-slate-200">
              <span className="text-slate-400 block text-[11px] font-semibold">Confirmation</span>
              <span className="font-bold text-slate-800">{item.confirmationLabel}</span>
            </div>
          </div>

          {item.note && (
            <div className="bg-amber-50 rounded-xl p-3 border border-amber-200 text-xs text-amber-950">
              <span className="font-bold block text-amber-900 mb-0.5">
                {lang === 'hi' ? 'अस्पताल स्टाफ की ओर से सूचना:' : 'Provider Notice:'}
              </span>
              "{item.note}"
            </div>
          )}
        </div>

        {/* Essential Items to Carry Before Leaving Village */}
        <div className="border-2 border-teal-200 bg-teal-50/60 rounded-2xl p-4 mb-5 text-xs">
          <div className="flex items-center gap-2 font-extrabold text-teal-950 text-sm mb-2.5">
            <CheckSquare className="w-4 h-4 text-teal-800" />
            <span>{t.checklist.whatToCarry}</span>
          </div>
          <ul className="space-y-1.5 text-slate-800 text-xs font-medium">
            <li className="flex items-center gap-2">✓ {t.checklist.carryAadhaar}</li>
            <li className="flex items-center gap-2">✓ {t.checklist.carryPrescription}</li>
            <li className="flex items-center gap-2">✓ {t.checklist.carryReports}</li>
            <li className="flex items-center gap-2">✓ {t.checklist.carryCash}</li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              stopSpeaking();
              onClose();
            }}
            className="flex-1 py-3 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            {lang === 'hi' ? 'वापस जाएं (Back)' : 'Close'}
          </button>
          <button
            onClick={() => {
              stopSpeaking();
              onClose();
              onStartJourney(item);
            }}
            className="flex-1 py-3 rounded-xl bg-teal-800 hover:bg-teal-900 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-md shadow-teal-800/20"
          >
            <span>{t.results.addToJourney}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
