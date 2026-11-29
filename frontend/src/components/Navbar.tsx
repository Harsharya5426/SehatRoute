import React from 'react';
import { Activity, Compass, Stethoscope, ShieldCheck, FileText } from 'lucide-react';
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
    <>
      {/* Top Header Bar */}
      <header className="bg-white border-b-2 border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Brand Logo & Motto */}
            <div
              className="flex items-center gap-3 cursor-pointer select-none"
              onClick={() => onTabChange('discovery')}
            >
              <div className="w-10 h-10 rounded-2xl bg-teal-800 flex items-center justify-center text-white shadow-md shadow-teal-800/20">
                <Activity className="w-6 h-6 stroke-[2.5]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-lg sm:text-xl tracking-tight text-teal-950">
                    {t.brandName}
                  </span>
                  <span className="text-[10px] uppercase font-extrabold tracking-wider px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300">
                    MERN
                  </span>
                </div>
                <p className="text-[11px] text-teal-800 font-semibold hidden sm:block">
                  {t.tagline}
                </p>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1">
              <button
                onClick={() => onTabChange('discovery')}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'discovery'
                    ? 'bg-teal-50 text-teal-900 border border-teal-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Compass className="w-4 h-4" />
                <span>{t.nav.discovery}</span>
              </button>

              <button
                onClick={() => onTabChange('journeys')}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'journeys'
                    ? 'bg-teal-50 text-teal-900 border border-teal-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <span>{t.nav.journey}</span>
              </button>

              <button
                onClick={() => onTabChange('provider')}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'provider'
                    ? 'bg-teal-50 text-teal-900 border border-teal-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Stethoscope className="w-4 h-4" />
                <span>{t.nav.provider}</span>
              </button>

              <button
                onClick={() => onTabChange('admin')}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'admin'
                    ? 'bg-teal-50 text-teal-900 border border-teal-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{t.nav.admin}</span>
              </button>

              <button
                onClick={() => onTabChange('referrals')}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'referrals'
                    ? 'bg-teal-50 text-teal-900 border border-teal-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>{t.nav.referral}</span>
              </button>
            </nav>

            {/* Right Action Bar: Language + Role Switcher */}
            <div className="flex items-center gap-2.5">
              
              {/* Bilingual Switcher */}
              <div className="flex items-center border-2 border-slate-300 rounded-xl p-0.5 bg-slate-50 shadow-xs">
                <button
                  onClick={() => onLanguageChange('en')}
                  className={`px-2.5 py-1 text-xs font-extrabold rounded-lg transition-all ${
                    lang === 'en'
                      ? 'bg-teal-800 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  English
                </button>
                <button
                  onClick={() => onLanguageChange('hi')}
                  className={`px-2.5 py-1 text-xs font-extrabold rounded-lg transition-all ${
                    lang === 'hi'
                      ? 'bg-teal-800 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  हिन्दी
                </button>
              </div>

              {/* Role Switcher Pill */}
              <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1 border border-slate-300">
                <button
                  onClick={() => {
                    onRoleChange('patient');
                    onTabChange('discovery');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                    activeRole === 'patient'
                      ? 'bg-white text-teal-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lang === 'hi' ? 'मरीज (Patient)' : 'Patient'}
                </button>
                <button
                  onClick={() => {
                    onRoleChange('provider');
                    onTabChange('provider');
                  }}
                  className={`px-2 py-1 rounded-lg text-xs font-bold transition-all ${
                    activeRole === 'provider'
                      ? 'bg-teal-800 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lang === 'hi' ? 'डॉक्टर/स्टाफ' : 'Provider'}
                </button>
                <button
                  onClick={() => {
                    onRoleChange('admin');
                    onTabChange('admin');
                  }}
                  className={`px-2 py-1 rounded-lg text-xs font-bold transition-all ${
                    activeRole === 'admin'
                      ? 'bg-slate-900 text-white shadow-xs'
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

      {/* Mobile Bottom Navigation Bar (Thumb Friendly for Phones) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t-2 border-slate-200 px-2 py-1.5 flex items-center justify-around shadow-lg">
        <button
          onClick={() => onTabChange('discovery')}
          className={`flex flex-col items-center py-1 px-2 rounded-lg text-[10px] font-bold ${
            activeTab === 'discovery' ? 'text-teal-800' : 'text-slate-500'
          }`}
        >
          <Compass className="w-5 h-5 mb-0.5" />
          <span>{lang === 'hi' ? 'खोजें' : 'Search'}</span>
        </button>

        <button
          onClick={() => onTabChange('journeys')}
          className={`flex flex-col items-center py-1 px-2 rounded-lg text-[10px] font-bold ${
            activeTab === 'journeys' ? 'text-teal-800' : 'text-slate-500'
          }`}
        >
          <Activity className="w-5 h-5 mb-0.5" />
          <span>{lang === 'hi' ? 'चेकलिस्ट' : 'Checklist'}</span>
        </button>

        <button
          onClick={() => onTabChange('provider')}
          className={`flex flex-col items-center py-1 px-2 rounded-lg text-[10px] font-bold ${
            activeTab === 'provider' ? 'text-teal-800' : 'text-slate-500'
          }`}
        >
          <Stethoscope className="w-5 h-5 mb-0.5" />
          <span>{lang === 'hi' ? 'अस्पताल' : 'Hospital'}</span>
        </button>

        <button
          onClick={() => onTabChange('admin')}
          className={`flex flex-col items-center py-1 px-2 rounded-lg text-[10px] font-bold ${
            activeTab === 'admin' ? 'text-teal-800' : 'text-slate-500'
          }`}
        >
          <ShieldCheck className="w-5 h-5 mb-0.5" />
          <span>{lang === 'hi' ? 'प्रशासक' : 'Admin'}</span>
        </button>
      </div>
    </>
  );
};
