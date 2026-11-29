import React, { useState } from 'react';
import { X, Phone, MapPin, Clock, ShieldCheck, CheckSquare, AlertTriangle, ArrowRight } from 'lucide-react';
import { SearchResultItem } from '../types';
import { ConfidenceBadge } from './ConfidenceBadge';
import { translations, Language } from '../i18n';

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

  if (!isOpen || !item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 relative">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Facility Header */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600">
              {item.facilityType}
            </span>
            <ConfidenceBadge
              score={item.confidenceScore}
              band={item.confidenceBand}
              bandLabel={item.confidenceBandLabel}
              breakdown={item.evidenceBreakdown}
            />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">{item.facilityName}</h2>
          <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            {item.addressLabel}
          </p>
        </div>

        {/* Demo Phone Call Alert */}
        <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-3.5 mb-5 flex items-start gap-3 text-xs text-amber-900">
          <Phone className="w-4 h-4 text-amber-700 mt-0.5 flex-shrink-0" />
          <div>
            <div className="font-bold text-amber-950">Call to reconfirm before travelling: {item.phone}</div>
            <p className="text-[11px] text-amber-800/90 mt-0.5">
              Simulated telephone number. Reconfirm doctor attendance, test slot availability, and timing.
            </p>
          </div>
        </div>

        {/* Service Details & Evidence */}
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/70 mb-5 text-xs">
          <h4 className="font-bold text-slate-900 mb-2">Requested Service Evidence</h4>
          <div className="grid grid-cols-2 gap-3 text-slate-600 mb-3">
            <div>
              <span className="text-slate-400 block text-[11px]">Service</span>
              <span className="font-semibold text-slate-800">{item.serviceName}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Reported Status</span>
              <span className="font-bold text-teal-800">{item.statusLabel}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Source Attribution</span>
              <span className="font-semibold text-slate-800">{item.sourceTypeLabel}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Confirmation Level</span>
              <span className="font-semibold text-slate-800">{item.confirmationLabel}</span>
            </div>
          </div>

          {item.note && (
            <div className="bg-white rounded-lg p-2.5 border border-slate-200 text-[11px] text-slate-700">
              <span className="font-bold block text-slate-900 mb-0.5">Latest Provider Note:</span>
              "{item.note}"
            </div>
          )}
        </div>

        {/* Pre-Travel Checklist Preview */}
        <div className="border border-teal-100 bg-teal-50/40 rounded-xl p-4 mb-5 text-xs">
          <div className="flex items-center gap-2 font-bold text-teal-950 mb-2">
            <CheckSquare className="w-4 h-4 text-teal-700" />
            <span>Pre-Travel Action Checklist</span>
          </div>
          <ul className="space-y-1.5 text-slate-700 text-[11px]">
            <li className="flex items-center gap-2">✓ Call {item.phone} to reconfirm doctor/technician presence</li>
            <li className="flex items-center gap-2">✓ Confirm any diagnostic preparation (fasting / full bladder)</li>
            <li className="flex items-center gap-2">✓ Carry doctor prescription & synthetic ID proof</li>
            <li className="flex items-center gap-2">✓ Plan route and have backup clinic identified</li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
          <button
            onClick={() => {
              onClose();
              onStartJourney(item);
            }}
            className="flex-1 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm shadow-teal-700/20"
          >
            <span>Plan Journey Checklist</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </div>
  );
};
