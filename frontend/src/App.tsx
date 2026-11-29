import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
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
    <div className="min-h-screen flex flex-col bg-[#F7FAF9] text-[#172B2A] pb-16 md:pb-0">
      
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

      {/* Contained Trust & Transparency Footer */}
      <footer className="mt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl border-2 border-slate-200/90 shadow-sm p-8 sm:p-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8 pb-8 border-b border-slate-100">
              
              {/* Column 1: Brand & Helplines */}
              <div className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-teal-800 text-white flex items-center justify-center shadow-xs">
                    <HeartPulse className="w-5 h-5 stroke-[2.5]" />
                  </div>
                  <div>
                    <span className="font-extrabold text-base tracking-tight text-slate-900 block leading-tight">
                      {t.brandName}
                    </span>
                    <span className="text-[11px] font-semibold text-teal-800">
                      {t.brandSubtitle}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  {lang === 'hi'
                    ? 'अस्पताल निकलने से पहले डॉक्टर, जांच मशीन व दवाओं की स्थिति जांचें — ताकि गांव से शहर का किराया और समय दोनों बच सकें।'
                    : 'Check healthcare availability before traveling so rural families avoid wasted bus trips, lost daily wages, and delayed treatment.'}
                </p>
                <div className="pt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold">
                  <a href="tel:108" className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100">
                    🚑 108 Ambulance
                  </a>
                  <a href="tel:104" className="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100">
                    📞 104 Health Advice
                  </a>
                </div>
              </div>

              {/* Column 2: Key Healthcare Services */}
              <div>
                <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider mb-3">
                  {lang === 'hi' ? 'प्रमुख स्वास्थ्य सेवाएं' : 'Key Health Services'}
                </h4>
                <ul className="space-y-2 text-xs text-slate-600 font-medium">
                  <li>• {lang === 'hi' ? 'सोनोग्राफी / अल्ट्रासाउंड (Ultrasound)' : 'Ultrasound / Sonography Scans'}</li>
                  <li>• {lang === 'hi' ? 'खून की जांच (CBC Blood Test)' : 'Complete Blood Count (CBC) Tests'}</li>
                  <li>• {lang === 'hi' ? 'बच्चों के डॉक्टर (Pediatricians)' : 'Pediatrician & Child Specialists'}</li>
                  <li>• {lang === 'hi' ? 'दिल के डॉक्टर (Cardiologists)' : 'Cardiology & Heart OPD'}</li>
                  <li>• {lang === 'hi' ? 'वेंटिलेटर / ICU बेड (ICU Beds)' : 'Emergency ICU Beds with Ventilators'}</li>
                  <li>• {lang === 'hi' ? 'जरूरी दवाएं (Essential Pharmacy)' : 'Government Pharmacy & Medicines'}</li>
                </ul>
              </div>

              {/* Column 3: Indian States & Districts Covered */}
              <div>
                <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider mb-3">
                  {lang === 'hi' ? 'कवर किए गए राज्य व जिले' : 'Supported States & Hubs'}
                </h4>
                <ul className="space-y-2 text-xs text-slate-600 font-medium">
                  <li>📍 <span className="font-bold text-slate-800">Uttar Pradesh:</span> Lucknow & Sub-districts</li>
                  <li>📍 <span className="font-bold text-slate-800">Delhi NCR:</span> New Delhi & Civil Hospitals</li>
                  <li>📍 <span className="font-bold text-slate-800">Maharashtra:</span> Pune & Mumbai Outskirts</li>
                  <li>📍 <span className="font-bold text-slate-800">Karnataka:</span> Bengaluru Rural & Districts</li>
                  <li>📍 <span className="font-bold text-slate-800">Rajasthan:</span> Jaipur & Rural Primary Centres</li>
                  <li>📍 <span className="font-bold text-slate-800">Bihar:</span> Patna & Divisional Hospitals</li>
                </ul>
              </div>

              {/* Column 4: ASHA & Patient Preparation */}
              <div>
                <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider mb-3">
                  {lang === 'hi' ? 'सफर से पहले तैयारी' : 'Pre-Travel Guidance'}
                </h4>
                <ul className="space-y-2 text-xs text-slate-600 font-medium">
                  <li>✓ {lang === 'hi' ? 'जाने से पहले सीधे फोन पर बात करें' : 'Call facility telephone before boarding'}</li>
                  <li>✓ {lang === 'hi' ? 'खाली पेट या पानी की तैयारी पूछें' : 'Verify test preparation (fasting / water)'}</li>
                  <li>✓ {lang === 'hi' ? 'पुराना डॉक्टर पर्चा व आधार कार्ड साथ रखें' : 'Carry Aadhaar ID & previous prescriptions'}</li>
                  <li>✓ {lang === 'hi' ? 'आशा कार्यकर्ता से मार्गदर्शन लें' : 'Seek guidance from village ASHA worker'}</li>
                  <li>✓ {lang === 'hi' ? 'आवाज़ में जानकारी सुनने के लिए स्पीकर बटन दबाएं' : 'Tap voice speaker button for audio assist'}</li>
                </ul>
              </div>

            </div>

            {/* Bottom Row */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500 font-medium">
              <div>
                © 2026 <span className="font-bold text-slate-700">SehatRoute Navigator</span>. All simulated facility data for demonstration.
              </div>
              <div className="flex items-center gap-3">
                <span className="text-emerald-700 font-bold">● Live MongoDB Connected</span>
                <span>•</span>
                <span>Bilingual English / हिन्दी</span>
                <span>•</span>
                <span className="text-teal-800 font-semibold">MERN Architecture</span>
              </div>
            </div>

          </div>
        </div>
      </footer>

    </div>
  );
}

export default App;
