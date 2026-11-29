import React from 'react';
import { Sparkles, ShieldCheck, AlertCircle } from 'lucide-react';
import { ExplainResponse } from '../types';
import { translations, Language } from '../i18n';

interface BedrockExplainCardProps {
  explanation: ExplainResponse | null;
  loading: boolean;
  lang: Language;
}

export const BedrockExplainCard: React.FC<BedrockExplainCardProps> = ({ explanation, loading, lang }) => {
  const t = translations[lang];

  if (loading) {
    return (
      <div className="bg-gradient-to-r from-teal-50/70 via-mint-50/40 to-white rounded-2xl border border-teal-100 p-5 mb-6 animate-pulse">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-5 h-5 bg-teal-200 rounded" />
          <div className="w-48 h-4 bg-teal-200 rounded" />
        </div>
        <div className="w-full h-3 bg-slate-200 rounded mb-2" />
        <div className="w-3/4 h-3 bg-slate-200 rounded" />
      </div>
    );
  }

  if (!explanation) return null;

  return (
    <div className="bg-gradient-to-r from-teal-50/80 via-emerald-50/40 to-white rounded-2xl border border-teal-200/80 p-5 mb-6 shadow-sm">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-teal-700 text-white flex items-center justify-center shadow-sm">
            <Sparkles className="w-4 h-4 text-amber-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-teal-950">{t.aiCard.title}</h3>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-teal-100/80 text-teal-800 border border-teal-200">
                AWS Bedrock Nova Lite
              </span>
            </div>
            <p className="text-xs text-slate-500">{t.aiCard.subTitle}</p>
          </div>
        </div>
      </div>

      {/* Summary Narrative */}
      <div className="bg-white/90 backdrop-blur rounded-xl p-3.5 border border-teal-100 mb-3 text-xs text-slate-800 leading-relaxed font-medium">
        {explanation.summary}
      </div>

      {/* Recommendations List */}
      {explanation.recommendations && explanation.recommendations.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 mb-3">
          {explanation.recommendations.map((rec, i) => (
            <div key={i} className="bg-white/80 rounded-xl p-3 border border-slate-200/80 text-xs">
              <div className="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-teal-100 text-teal-800 text-[11px] flex items-center justify-center font-bold">
                  {i + 1}
                </span>
                <span>{rec.facilityName || rec.facilityId}</span>
              </div>
              <p className="text-slate-600 mb-1 text-[11px]">{rec.reason}</p>
              <div className="text-amber-800 font-medium text-[11px] bg-amber-50 rounded px-2 py-1 border border-amber-200/60">
                {rec.caveat}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Mandatory Disclaimer */}
      <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-1 border-t border-teal-100/60">
        <AlertCircle className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
        <span>{explanation.disclaimer || t.aiCard.disclaimerNote}</span>
      </div>
    </div>
  );
};
