import React from 'react';
import { Activity, Globe, User, ShieldCheck, Stethoscope, Compass } from 'lucide-react';
import { translations, Language } from '../i18n';
import { UserRole } from '../types';

interface NavbarProps {
  lang: Language;
  onLanguageChange: (l: Language) => void;
  activeRole: UserRole;
  onRoleChange: (r: UserRole) => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  lang,
  onLanguageChange,
  activeRole,
  onRoleChange,
  activeTab,
  onTabChange,
}) => {
  const t = translations[lang];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Motto */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onTabChange('discovery')}>
            <div className="w-10 h-10 rounded-xl bg-teal-700 flex items-center justify-center text-white shadow-sm shadow-teal-700/20">
              <Activity className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl tracking-tight text-teal-900">{t.brandName}</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200">
                  MVP
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">{t.tagline}</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              onClick={() => onTabChange('discovery')}
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                activeTab === 'discovery'
                  ? 'bg-teal-50 text-teal-800'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Compass className="w-4 h-4" />
              {t.nav.discovery}
            </button>

            <button
              onClick={() => onTabChange('journeys')}
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                activeTab === 'journeys'
                  ? 'bg-teal-50 text-teal-800'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {t.nav.journey}
            </button>

            <button
              onClick={() => onTabChange('provider')}
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                activeTab === 'provider'
                  ? 'bg-teal-50 text-teal-800'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Stethoscope className="w-4 h-4" />
              {t.nav.provider}
            </button>

            <button
              onClick={() => onTabChange('admin')}
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                activeTab === 'admin'
                  ? 'bg-teal-50 text-teal-800'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              {t.nav.admin}
            </button>

            <button
              onClick={() => onTabChange('referrals')}
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                activeTab === 'referrals'
                  ? 'bg-teal-50 text-teal-800'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {t.nav.referral}
            </button>
          </nav>

          {/* Right Action Bar: Language + Role Switcher */}
          <div className="flex items-center gap-3">
            
            {/* Bilingual Switcher */}
            <div className="flex items-center border border-slate-200 rounded-lg p-0.5 bg-slate-50">
              <button
                onClick={() => onLanguageChange('en')}
                className={`px-2.5 py-1 text-xs font-bold rounded-md transition-all ${
                  lang === 'en' ? 'bg-white text-teal-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => onLanguageChange('hi')}
                className={`px-2.5 py-1 text-xs font-bold rounded-md transition-all ${
                  lang === 'hi' ? 'bg-white text-teal-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                हिन्दी
              </button>
            </div>

            {/* Role Switcher Pill */}
            <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1 border border-slate-200/80">
              <span className="text-[11px] font-semibold text-slate-500 pl-2 pr-1 hidden sm:inline">Role:</span>
              <button
                onClick={() => { onRoleChange('patient'); onTabChange('discovery'); }}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  activeRole === 'patient'
                    ? 'bg-white text-teal-800 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Patient
              </button>
              <button
                onClick={() => { onRoleChange('provider'); onTabChange('provider'); }}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  activeRole === 'provider'
                    ? 'bg-teal-700 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Provider
              </button>
              <button
                onClick={() => { onRoleChange('admin'); onTabChange('admin'); }}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  activeRole === 'admin'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Admin
              </button>
            </div>

          </div>

        </div>
      </div>
    </header>
  );
};
