import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { DemoBanner } from './components/DemoBanner';
import { PatientDiscoveryView } from './views/PatientDiscoveryView';
import { ProviderWorkspaceView } from './views/ProviderWorkspaceView';
import { AdminDashboardView } from './views/AdminDashboardView';
import { MyJourneysView } from './views/MyJourneysView';
import { ReferralRelayView } from './views/ReferralRelayView';
import { fetchServices } from './api';
import { ServiceItem, UserRole } from './types';
import { Language, translations } from './i18n';
import { HeartPulse, CheckCircle2 } from 'lucide-react';

export function App() {
  const [lang, setLang] = useState<Language>(() => {
    return (localStorage.getItem('sehatroute_lang') as Language) || 'hi'; // Default to Hindi for rural accessibility
  });

  const [activeRole, setActiveRole] = useState<UserRole>('patient');
  const [activeTab, setActiveTab] = useState<string>('discovery');
  const [services, setServices] = useState<ServiceItem[]>([]);

  useEffect(() => {
    localStorage.setItem('sehatroute_lang', lang);
  }, [lang]);

  useEffect(() => {
    fetchServices().then(setServices).catch(console.error);
  }, []);

  const handleLanguageChange = (newLang: Language) => {
    setLang(newLang);
  };

  const handleRoleChange = (role: UserRole) => {
    setActiveRole(role);
  };

  const t = translations[lang];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF9] text-[#172B2A] pb-16 md:pb-0">
      
      {/* Persistent Simulated Demo Disclosure Banner */}
      <DemoBanner lang={lang} />

      {/* Shared Application Shell Header & Mobile Bottom Bar */}
      <Navbar
        lang={lang}
        onLanguageChange={handleLanguageChange}
        activeRole={activeRole}
        onRoleChange={handleRoleChange}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Dynamic View Content */}
      <main className="flex-1">
        {activeTab === 'discovery' && (
          <PatientDiscoveryView
            services={services}
            lang={lang}
            onPlanJourneySuccess={() => setActiveTab('journeys')}
          />
        )}

        {activeTab === 'journeys' && (
          <MyJourneysView lang={lang} />
        )}

        {activeTab === 'provider' && (
          <ProviderWorkspaceView lang={lang} />
        )}

        {activeTab === 'admin' && (
          <AdminDashboardView lang={lang} />
        )}

        {activeTab === 'referrals' && (
          <ReferralRelayView lang={lang} />
        )}
      </main>

      {/* Trust & Transparency Footer */}
      <footer className="bg-white border-t-2 border-slate-200 py-8 mt-12 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <HeartPulse className="w-5 h-5 text-teal-800" />
            <span className="font-extrabold text-slate-900">{t.brandName}</span>
            <span className="text-teal-800 font-semibold">• {t.brandSubtitle}</span>
          </div>

          <p className="text-center sm:text-right text-[11px] text-slate-500 max-w-xl leading-relaxed">
            {lang === 'hi'
              ? 'यह एक सिम्युलेटेड डेमो प्रोटोटाइप है। यह चिकित्सा निदान, परामर्श या उपचार की गारंटी नहीं देता है। यात्रा से पहले फोन करके पुष्टि करें।'
              : 'Simulated demonstration prototype. Does not provide clinical diagnosis, triage, treatment recommendations or guarantees. Call before travelling.'}
          </p>
        </div>
      </footer>

    </div>
  );
}

export default App;
