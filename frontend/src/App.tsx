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
import { ShieldCheck, HeartPulse } from 'lucide-react';

export function App() {
  const [lang, setLang] = useState<Language>(() => {
    return (localStorage.getItem('sehatroute_lang') as Language) || 'en';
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
    <div className="min-h-screen flex flex-col bg-[#F7FAF9] text-[#172B2A]">
      
      {/* Persistent Simulated Demo Disclosure Banner */}
      <DemoBanner lang={lang} />

      {/* Shared Application Shell Header */}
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
      <footer className="bg-white border-t border-slate-200 py-8 mt-12 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <HeartPulse className="w-4 h-4 text-teal-700" />
            <span className="font-bold text-slate-800">SehatRoute Prototype</span>
            <span>• Hackathon MVP Built on AWS Serverless</span>
          </div>

          <p className="text-center sm:text-right text-[11px] text-slate-400 max-w-xl">
            Simulated demonstration. Does not provide clinical diagnosis, triage, treatment recommendations or guarantees. All facility names and reports are synthetic.
          </p>
        </div>
      </footer>

    </div>
  );
}

export default App;
