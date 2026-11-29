import React from 'react';
import { AlertCircle, ShieldAlert } from 'lucide-react';
import { translations, Language } from '../i18n';

interface DemoBannerProps {
  lang: Language;
}

export const DemoBanner: React.FC<DemoBannerProps> = ({ lang }) => {
  const t = translations[lang];

  return (
    <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 text-xs md:text-sm text-amber-900 flex items-center justify-center gap-2">
      <ShieldAlert className="w-4 h-4 text-amber-600 flex-shrink-0" />
      <span className="font-semibold text-amber-800 tracking-wide uppercase text-[11px] bg-amber-200/60 px-1.5 py-0.5 rounded">
        Demo Mode
      </span>
      <span>{t.demoDisclaimer}</span>
    </div>
  );
};
