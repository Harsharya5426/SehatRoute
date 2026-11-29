import React, { useState, useEffect } from 'react';
import {
  Search,
  MapPin,
  RefreshCw,
  Phone,
  Volume2,
  VolumeX,
  AlertCircle,
  HelpCircle,
  Compass,
  Heart,
  Baby,
  Activity,
  Bed,
  Pill,
  Sparkles,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  CheckCircle2,
  Users,
  Award,
  Clock,
  ArrowRight
} from 'lucide-react';
import { ServiceItem, SearchResultItem, ExplainResponse } from '../types';
import { searchFacilities, explainSearchResults } from '../api';
import { FacilityCard } from '../components/FacilityCard';
import { BedrockExplainCard } from '../components/BedrockExplainCard';
import { FacilityModal } from '../components/FacilityModal';
import { JourneyPlannerModal } from '../components/JourneyPlannerModal';
import { translations, Language } from '../i18n';
import { speakText, stopSpeaking } from '../utils/speech';

interface PatientDiscoveryViewProps {
  services: ServiceItem[];
  lang: Language;
  onPlanJourneySuccess?: () => void;
}

const STATES_CITIES: Record<string, string[]> = {
  'All States': ['All Cities'],
  'Uttar Pradesh': ['All Cities', 'Lucknow'],
  Delhi: ['All Cities', 'New Delhi'],
  Maharashtra: ['All Cities', 'Pune', 'Mumbai'],
  Karnataka: ['All Cities', 'Bengaluru'],
  Rajasthan: ['All Cities', 'Jaipur'],
  Bihar: ['All Cities', 'Patna'],
};

export const PatientDiscoveryView: React.FC<PatientDiscoveryViewProps> = ({
  services,
  lang,
  onPlanJourneySuccess,
}) => {
  const t = translations[lang];

  const [query, setQuery] = useState('');
  const [selectedState, setSelectedState] = useState('Uttar Pradesh');
  const [selectedCity, setSelectedCity] = useState('Lucknow');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [minConfidence, setMinConfidence] = useState(0);

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [explanation, setExplanation] = useState<ExplainResponse | null>(null);
  const [explaining, setExplaining] = useState(false);
  const [isSpeakingSummary, setIsSpeakingSummary] = useState(false);

  // FAQ Accordion State
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  // Modals
  const [activeItem, setActiveItem] = useState<SearchResultItem | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isPlannerOpen, setIsPlannerOpen] = useState(false);

  useEffect(() => {
    executeSearch('ultrasound', 'Uttar Pradesh', 'Lucknow');
  }, []);

  const executeSearch = async (
    qVal: string = query,
    stVal: string = selectedState,
    ctVal: string = selectedCity
  ) => {
    setLoading(true);
    try {
      const stateParam = stVal === 'All States' ? undefined : stVal;
      const cityParam = ctVal === 'All Cities' ? undefined : ctVal;

      const data = await searchFacilities({
        q: qVal || undefined,
        state: stateParam,
        city: cityParam,
        minConfidence: minConfidence > 0 ? minConfidence : undefined,
      });

      setResults(data.results);

      if (data.results.length > 0) {
        setExplaining(true);
        const topIds = data.results.slice(0, 3).map((r) => r.facilityId);
        const srvId = data.results[0].serviceId || 'SRV-ULTRASOUND';
        try {
          const exp = await explainSearchResults(srvId, topIds, lang);
          setExplanation(exp);
        } catch {
          setExplanation(null);
        } finally {
          setExplaining(false);
        }
      } else {
        setExplanation(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch();
  };

  const handleQuickNeed = (keyword: string) => {
    setQuery(keyword);
    executeSearch(keyword);
  };

  const toggleSpeakSummary = () => {
    if (isSpeakingSummary) {
      stopSpeaking();
      setIsSpeakingSummary(false);
      return;
    }
    if (explanation?.summary) {
      setIsSpeakingSummary(true);
      speakText(explanation.summary, lang);
      setTimeout(() => setIsSpeakingSummary(false), 12000);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      {/* 1. Emergency Helplines Pill Bar */}
      <div className="bg-rose-50 border border-rose-200/90 rounded-2xl p-3 mb-6 flex flex-wrap items-center justify-between gap-3 text-xs shadow-xs">
        <div className="flex items-center gap-2 font-bold text-rose-950">
          <Phone className="w-4 h-4 text-rose-600 animate-bounce" />
          <span>{t.emergencyBanner.title}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="tel:108"
            className="px-3 py-1 rounded-full bg-rose-600 text-white font-extrabold hover:bg-rose-700 transition-colors shadow-xs"
          >
            {t.emergencyBanner.ambulance}
          </a>
          <a
            href="tel:104"
            className="px-3 py-1 rounded-full bg-white text-rose-800 border border-rose-300 font-bold hover:bg-rose-100 transition-colors"
          >
            {t.emergencyBanner.healthHelpline}
          </a>
          <a
            href="tel:102"
            className="px-3 py-1 rounded-full bg-white text-rose-800 border border-rose-300 font-bold hover:bg-rose-100 transition-colors"
          >
            {t.emergencyBanner.maternal}
          </a>
        </div>
      </div>

      {/* 2. Hero Section: Split Content with Visual Healthcare Photography */}
      <div className="bg-white rounded-3xl border-2 border-slate-200/90 shadow-sm p-6 sm:p-10 mb-8 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold">
              <ShieldCheck className="w-4 h-4 text-teal-700" />
              <span>{lang === 'hi' ? 'ग्रामीण परिवारों एवं आशा कार्यकर्ताओं का विश्वास' : 'Trusted by Rural Families & ASHA Workers'}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              {t.hero.title}
            </h1>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed font-medium">
              {t.hero.subtitle}
            </p>

            {/* Quick Stats Strip */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3">
                <span className="text-xl sm:text-2xl font-extrabold text-teal-800 block">14+</span>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  {lang === 'hi' ? 'अस्पताल व केंद्र' : 'Hospitals'}
                </span>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3">
                <span className="text-xl sm:text-2xl font-extrabold text-teal-800 block">6</span>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  {lang === 'hi' ? 'भारतीय राज्य' : 'States'}
                </span>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3">
                <span className="text-xl sm:text-2xl font-extrabold text-emerald-700 block">100%</span>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  {lang === 'hi' ? 'किराया बचत' : 'Travel Saved'}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative">
            <div className="rounded-2xl overflow-hidden shadow-lg border-2 border-teal-100 relative group">
              <img
                src="https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80"
                alt="Community Healthcare Worker"
                className="w-full h-64 sm:h-80 object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent flex flex-col justify-end p-5 text-white">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-300 mb-1">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{lang === 'hi' ? 'ताज़ा उपलब्धता पुष्टि' : 'Verified Availability Signals'}</span>
                </div>
                <p className="text-xs text-slate-200 leading-snug">
                  {lang === 'hi'
                    ? 'अस्पताल निकलने से पहले फोन करें ताकि सोनोग्राफी, सीबीसी व डॉक्टर उपलब्ध मिलें।'
                    : 'Real-time doctor attendance, equipment readiness, and telephone reconfirmation before you travel.'}
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* 3. Easy 3-Step Guide for Rural Citizens */}
      <div className="bg-teal-900 text-white rounded-3xl p-6 sm:p-8 mb-8 shadow-sm">
        <div className="flex items-center justify-between mb-4 border-b border-teal-800/80 pb-3">
          <span className="text-xs font-bold tracking-wider uppercase bg-teal-800 px-3 py-1 rounded-full text-amber-300">
            {t.howItWorks.badge}
          </span>
          <span className="text-xs text-teal-200 font-semibold">{t.howItWorks.title}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="bg-teal-800/60 rounded-2xl p-4 border border-teal-700/50">
            <div className="font-extrabold text-amber-300 text-sm mb-1">{t.howItWorks.step1Title}</div>
            <p className="text-teal-100/90 leading-relaxed text-xs">{t.howItWorks.step1Desc}</p>
          </div>
          <div className="bg-teal-800/60 rounded-2xl p-4 border border-teal-700/50">
            <div className="font-extrabold text-amber-300 text-sm mb-1">{t.howItWorks.step2Title}</div>
            <p className="text-teal-100/90 leading-relaxed text-xs">{t.howItWorks.step2Desc}</p>
          </div>
          <div className="bg-teal-800/60 rounded-2xl p-4 border border-teal-700/50">
            <div className="font-extrabold text-amber-300 text-sm mb-1">{t.howItWorks.step3Title}</div>
            <p className="text-teal-100/90 leading-relaxed text-xs">{t.howItWorks.step3Desc}</p>
          </div>
        </div>
      </div>

      {/* 4. Common Rural Health Needs Touch Grid */}
      <div className="mb-6">
        <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
          {t.quickCategories.title}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: t.quickCategories.ultrasound, icon: Activity, q: 'ultrasound', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
            { label: t.quickCategories.cbc, icon: Activity, q: 'cbc', color: 'bg-rose-50 text-rose-800 border-rose-200' },
            { label: t.quickCategories.pediatrician, icon: Baby, q: 'pediatrician', color: 'bg-sky-50 text-sky-800 border-sky-200' },
            { label: t.quickCategories.cardiologist, icon: Heart, q: 'cardiologist', color: 'bg-amber-50 text-amber-800 border-amber-200' },
            { label: t.quickCategories.icu, icon: Bed, q: 'icu', color: 'bg-purple-50 text-purple-800 border-purple-200' },
            { label: t.quickCategories.fever, icon: Pill, q: 'paracetamol', color: 'bg-teal-50 text-teal-800 border-teal-200' },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <button
                key={idx}
                onClick={() => handleQuickNeed(item.q)}
                className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between hover:shadow-md transition-all active:scale-95 ${item.color}`}
              >
                <Icon className="w-5 h-5 mb-2 opacity-80" />
                <span className="font-bold text-xs leading-snug">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Main Search Bar & Location Selectors */}
      <div className="bg-white rounded-3xl shadow-sm border-2 border-slate-200 p-4 sm:p-6 mb-8">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row items-center gap-3">
          
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.hero.searchPlaceholder}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-sm bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>

          <div className="w-full md:w-44 flex items-center gap-1.5 border border-slate-300 rounded-xl px-3 py-2.5 bg-slate-50">
            <MapPin className="w-4 h-4 text-teal-700 flex-shrink-0" />
            <select
              value={selectedState}
              onChange={(e) => {
                setSelectedState(e.target.value);
                const firstCity = STATES_CITIES[e.target.value]?.[0] || 'All Cities';
                setSelectedCity(firstCity);
              }}
              className="w-full bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
            >
              {Object.keys(STATES_CITIES).map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          <div className="w-full md:w-36 flex items-center gap-1.5 border border-slate-300 rounded-xl px-3 py-2.5 bg-slate-50">
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
            >
              {(STATES_CITIES[selectedState] || ['All Cities']).map((ct) => (
                <option key={ct} value={ct}>{ct}</option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full md:w-auto px-6 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-extrabold shadow-sm shadow-teal-700/20 transition-all flex items-center justify-center gap-2 flex-shrink-0"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            <span>{t.hero.findButton}</span>
          </button>
        </form>

        {/* Category Filter Pills & Min Score */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-3 border-t border-slate-100 mt-4 no-scrollbar">
          {[
            { id: 'All', label: t.categories.all },
            { id: 'Diagnostics', label: t.categories.diagnostics },
            { id: 'Specialists', label: t.categories.specialists },
            { id: 'Medicines', label: t.categories.medicines },
            { id: 'General Care', label: t.categories.general },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.id);
                if (cat.id === 'All') executeSearch();
                else executeSearch(cat.id);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex-shrink-0 transition-all ${
                selectedCategory === cat.id
                  ? 'bg-teal-800 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}

          <div className="ml-auto hidden sm:flex items-center gap-2 text-xs text-slate-500 pl-4 border-l border-slate-200">
            <span>{t.results.minConfidence}:</span>
            <select
              value={minConfidence}
              onChange={(e) => {
                const val = Number(e.target.value);
                setMinConfidence(val);
                executeSearch(query, selectedState, selectedCity);
              }}
              className="text-xs font-bold text-slate-800 bg-slate-50 border border-slate-300 rounded-lg px-2 py-1 cursor-pointer"
            >
              <option value={0}>Any Score / कोई भी</option>
              <option value={40}>≥ 40 (पीला/Yellow)</option>
              <option value={60}>≥ 60 (मध्यम/Moderate)</option>
              <option value={80}>≥ 80 (हरा/Green High)</option>
            </select>
          </div>
        </div>
      </div>

      {/* 6. Bedrock AI Explanation Card with Audio Button */}
      {explanation && (
        <div className="relative mb-8">
          <BedrockExplainCard explanation={explanation} loading={explaining} lang={lang} />
          <button
            onClick={toggleSpeakSummary}
            className="absolute top-4 right-4 px-3 py-1.5 rounded-xl bg-white shadow-sm border border-teal-200 text-teal-800 text-xs font-bold flex items-center gap-1.5 hover:bg-teal-50 transition-colors"
          >
            {isSpeakingSummary ? <VolumeX className="w-4 h-4 text-rose-600" /> : <Volume2 className="w-4 h-4 text-teal-700" />}
            <span>{isSpeakingSummary ? 'बंद करें (Stop)' : t.results.listenVoice}</span>
          </button>
        </div>
      )}

      {/* 7. Results Section */}
      <div className="mb-12">
        <div className="flex items-center justify-between mb-4">
          <div className="text-base font-extrabold text-slate-900">
            <span>{results.length} {t.results.found}</span>
            {selectedCity !== 'All Cities' && (
              <span className="text-teal-800 font-bold"> in {selectedCity}, {selectedState}</span>
            )}
          </div>
          <div className="text-xs text-slate-500 font-medium hidden sm:block">
            {t.results.sortBy}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white rounded-2xl border border-slate-200 p-5 h-72 animate-pulse">
                <div className="w-24 h-4 bg-slate-200 rounded mb-3" />
                <div className="w-48 h-6 bg-slate-200 rounded mb-2" />
                <div className="w-32 h-4 bg-slate-200 rounded mb-4" />
                <div className="w-full h-24 bg-slate-100 rounded mb-4" />
                <div className="w-full h-10 bg-slate-200 rounded" />
              </div>
            ))}
          </div>
        ) : results.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {results.map((item) => (
              <FacilityCard
                key={`${item.facilityId}-${item.serviceId}`}
                item={item}
                lang={lang}
                onOpenModal={(it) => {
                  setActiveItem(it);
                  setIsDetailOpen(true);
                }}
                onPlanJourney={(it) => {
                  setActiveItem(it);
                  setIsPlannerOpen(true);
                }}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border-2 border-slate-200 p-10 text-center max-w-md mx-auto">
            <AlertCircle className="w-12 h-12 text-slate-400 mx-auto mb-3" />
            <h3 className="font-extrabold text-slate-900 text-base mb-1">
              {lang === 'hi' ? 'कोई अस्पताल या केंद्र नहीं मिला' : 'No facilities found'}
            </h3>
            <p className="text-xs text-slate-500 mb-4 leading-relaxed">
              {lang === 'hi'
                ? 'कृपया दूसरा जिला या राज्य चुनें, अथवा खोज शब्द बदलें।'
                : 'Try selecting a different district, changing search terms, or lowering the score threshold.'}
            </p>
            <button
              onClick={() => {
                setQuery('ultrasound');
                setSelectedState('Uttar Pradesh');
                setSelectedCity('Lucknow');
                setMinConfidence(0);
                executeSearch('ultrasound', 'Uttar Pradesh', 'Lucknow');
              }}
              className="px-5 py-2.5 rounded-xl bg-teal-700 text-white text-xs font-bold"
            >
              {lang === 'hi' ? 'लखनऊ के डेमो परिणाम देखें' : 'View Lucknow Demo Results'}
            </button>
          </div>
        )}
      </div>

      {/* 8. Visual Healthcare Services Gallery (Image-backed) */}
      <div className="mb-14">
        <div className="text-center max-w-2xl mx-auto mb-6">
          <span className="text-xs font-bold text-teal-800 uppercase tracking-wider bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
            {lang === 'hi' ? 'विशेष स्वास्थ्य सेवाएं' : 'Specialized Healthcare Services'}
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-2">
            {lang === 'hi' ? 'गांव से शहर जाने से पहले इन जांचों की पुष्टि करें' : 'Track Essential Scans & Specialist Care'}
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            {lang === 'hi'
              ? 'अक्सर इन जांचों के लिए ग्रामीण मरीजों को दूर जाना पड़ता है — इसलिए रिपोर्ट देखकर ही निकलें।'
              : 'These high-demand services frequently cause avoidable travel due to machine maintenance or doctor unavailability.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Card 1: Ultrasound */}
          <div className="bg-white rounded-2xl border-2 border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow">
            <img
              src="https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=600&q=80"
              alt="Ultrasound & Scans"
              className="w-full h-40 object-cover"
            />
            <div className="p-4">
              <h3 className="font-extrabold text-slate-900 text-sm mb-1">
                {lang === 'hi' ? 'सोनोग्राफी व अल्ट्रासाउंड' : 'Ultrasound & Sonography'}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed mb-3">
                {lang === 'hi'
                  ? 'सोनोलॉजिस्ट की उपस्थिति व मशीन चालू होने की ताज़ा पुष्टि देखें।'
                  : 'Check sonologist duty roster, machine calibration status, and daily token limits.'}
              </p>
              <button
                onClick={() => handleQuickNeed('ultrasound')}
                className="text-xs font-bold text-teal-800 flex items-center gap-1 hover:underline"
              >
                <span>{lang === 'hi' ? 'अस्पताल खोजें' : 'Check Centers'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Card 2: Pathology */}
          <div className="bg-white rounded-2xl border-2 border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow">
            <img
              src="https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=600&q=80"
              alt="Pathology & Blood Tests"
              className="w-full h-40 object-cover"
            />
            <div className="p-4">
              <h3 className="font-extrabold text-slate-900 text-sm mb-1">
                {lang === 'hi' ? 'खून की जांच (CBC & Pathology)' : 'CBC & Diagnostic Pathology'}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed mb-3">
                {lang === 'hi'
                  ? 'प्लेटलेट, हीमोग्लोबिन व ऑटोमेटेड एनालाइजर की रीजेंट उपलब्धता।'
                  : 'Automated hematology analyzer status and laboratory reagent availability.'}
              </p>
              <button
                onClick={() => handleQuickNeed('cbc')}
                className="text-xs font-bold text-teal-800 flex items-center gap-1 hover:underline"
              >
                <span>{lang === 'hi' ? 'लैब खोजें' : 'Find Labs'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Card 3: Pediatric */}
          <div className="bg-white rounded-2xl border-2 border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow">
            <img
              src="https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&w=600&q=80"
              alt="Child Doctor & Pediatrician"
              className="w-full h-40 object-cover"
            />
            <div className="p-4">
              <h3 className="font-extrabold text-slate-900 text-sm mb-1">
                {lang === 'hi' ? 'शिशु व बाल रोग विशेषज्ञ' : 'Pediatric Child Specialists'}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed mb-3">
                {lang === 'hi'
                  ? 'छोटे बच्चों के डॉक्टर की ओपीडी समय व टीकाकरण की स्थिति।'
                  : 'Pediatrician OPD hours, immunization ward readiness, and emergency duty.'}
              </p>
              <button
                onClick={() => handleQuickNeed('pediatrician')}
                className="text-xs font-bold text-teal-800 flex items-center gap-1 hover:underline"
              >
                <span>{lang === 'hi' ? 'डॉक्टर खोजें' : 'Find Doctors'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Card 4: Cardiology & ICU */}
          <div className="bg-white rounded-2xl border-2 border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow">
            <img
              src="https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=600&q=80"
              alt="Heart Care & ICU"
              className="w-full h-40 object-cover"
            />
            <div className="p-4">
              <h3 className="font-extrabold text-slate-900 text-sm mb-1">
                {lang === 'hi' ? 'कार्डियोलॉजी व वेंटिलेटर बेड' : 'Cardiology & ICU Ventilator'}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed mb-3">
                {lang === 'hi'
                  ? 'हार्ट स्पेशलिस्ट ओपीडी व इमरजेंसी आईसीयू बेड का खालीपन।'
                  : 'Cardiologist consultation roster and real-time vacant ICU ventilator beds.'}
              </p>
              <button
                onClick={() => handleQuickNeed('cardiologist')}
                className="text-xs font-bold text-teal-800 flex items-center gap-1 hover:underline"
              >
                <span>{lang === 'hi' ? 'इमरजेंसी बेड देखें' : 'View Capacity'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 9. Real Rural Stories / Community Voices (Image-backed) */}
      <div className="bg-slate-50 border-2 border-slate-200/90 rounded-3xl p-6 sm:p-10 mb-14">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-xs font-bold text-teal-800 uppercase tracking-wider bg-white px-3 py-1 rounded-full border border-slate-200">
            {lang === 'hi' ? 'गांव के अनुभव' : 'Community Voices'}
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-2">
            {lang === 'hi' ? 'समय और बस किराया बचने के वास्तविक अनुभव' : 'How Rural Families Avoided Wasted Trips'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Story 1 */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
            <p className="text-xs text-slate-700 leading-relaxed italic mb-4">
              {lang === 'hi'
                ? '"सीतापुर से लखनऊ का बस किराया ₹400 लगता है। सेहतरूट पर देखा कि सरकारी अस्पताल की अल्ट्रासाउंड मशीन खराब थी, तो हमने सीधे अवध हब का रुख किया और हमारा पूरा दिन बच गया।"'
                : '"Bus fare from Sitapur to Lucknow is ₹400 for two people. Checking SehatRoute showed the civil hospital scanner was down for repair, so we went straight to the working hub and saved our whole day."'}
            </p>
            <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80"
                alt="Ramesh Kumar"
                className="w-10 h-10 rounded-full object-cover border border-teal-200"
              />
              <div>
                <span className="font-extrabold text-xs text-slate-900 block">Ramesh Kumar</span>
                <span className="text-[11px] text-slate-500 font-medium">Sitapur District, UP</span>
              </div>
            </div>
          </div>

          {/* Story 2 */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
            <p className="text-xs text-slate-700 leading-relaxed italic mb-4">
              {lang === 'hi'
                ? '"बच्चे को तेज बुखार था। मैंने सेहतरूट पर हिंदी में बोलकर सुना कि बच्चों के डॉक्टर आज दोपहर 2 बजे तक बैठेंगे। फोन करके पक्का किया और समय पर इलाज मिला।"'
                : '"My child had a high fever. I used the Hindi audio assist button to hear the pediatrician roster. Phoned the clinic directly and got medicine without waiting in a hot bus queue."'}
            </p>
            <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
              <img
                src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80"
                alt="Sunita Devi"
                className="w-10 h-10 rounded-full object-cover border border-teal-200"
              />
              <div>
                <span className="font-extrabold text-xs text-slate-900 block">Sunita Devi</span>
                <span className="text-[11px] text-slate-500 font-medium">Barabanki Rural</span>
              </div>
            </div>
          </div>

          {/* Story 3 */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
            <p className="text-xs text-slate-700 leading-relaxed italic mb-4">
              {lang === 'hi'
                ? '"मैं गांव की आशा कार्यकर्ता हूँ। अब गर्भवती महिलाओं को सुबह 7 बजे की बस में बैठाने से पहले हम सेहतरूट पर सोनोग्राफी की उपलब्धता देख लेते हैं।"'
                : '"As a village ASHA health worker, we now verify hospital ultrasound tokens on SehatRoute before sending pregnant mothers on the morning bus. Zero wasted journeys."'}
            </p>
            <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
              <img
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&q=80"
                alt="Rekha Sharma"
                className="w-10 h-10 rounded-full object-cover border border-teal-200"
              />
              <div>
                <span className="font-extrabold text-xs text-slate-900 block">Rekha Sharma (ASHA)</span>
                <span className="text-[11px] text-slate-500 font-medium">Lucknow Rural Healthcare</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 10. Frequently Asked Questions (FAQ) Accordion */}
      <div className="bg-white rounded-3xl border-2 border-slate-200/90 p-6 sm:p-10 mb-8 shadow-sm">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-xs font-bold text-teal-800 uppercase tracking-wider bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
            {lang === 'hi' ? 'अक्सर पूछे जाने वाले सवाल' : 'Frequently Asked Questions'}
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-2">
            {lang === 'hi' ? 'सेहतरूट के बारे में जरूरी जानकारी' : 'Everything You Need to Know'}
          </h2>
        </div>

        <div className="space-y-3 max-w-3xl mx-auto text-xs">
          {[
            {
              q: lang === 'hi' ? '1. भरोसा स्कोर (0-100) कैसे तय होता है?' : '1. How is the 0-100 Confidence Score calculated?',
              a: lang === 'hi'
                ? 'यह स्कोर 4 बातों पर आधारित है: रिपोर्ट कितनी ताज़ा है (35%), जानकारी किसने दी (30%), अस्पताल द्वारा पुष्टि (25%), और पूरी जानकारी (10%)। 80 से ऊपर का स्कोर ताज़ा पुष्टि दर्शाता है।'
                : 'The score is calculated mathematically from 4 factors: Report Freshness (35%), Source Reliability (30%), Provider Confirmation (25%), and Data Completeness (10%). Scores 80+ indicate strong fresh evidence.'
            },
            {
              q: lang === 'hi' ? '2. क्या मुझे जाने से पहले फोन करना जरूरी है?' : '2. Why is calling the hospital before leaving strongly recommended?',
              a: lang === 'hi'
                ? 'हाँ! अस्पताल में डॉक्टरों की ड्यूटी या मशीन की स्थिति किसी भी समय बदल सकती है। सेहतरूट पर दिए गए "कॉल करें" बटन को दबाकर निकलने से पहले अवश्य बात करें।'
                : 'Yes! Medical equipment status or emergency doctor rosters can shift. Always tap the direct "Call Facility" button to reconfirm before taking a bus or train.'
            },
            {
              q: lang === 'hi' ? '3. आवाज़ में जानकारी सुनने वाला बटन कैसे काम करता है?' : '3. How does the voice audio narration feature work?',
              a: lang === 'hi'
                ? 'हर कार्ड पर एक स्पीकर का निशान है। उसे छूने पर अस्पताल का नाम, डॉक्टर की स्थिति और फोन नंबर हिंदी या अंग्रेजी में बोलकर सुनाया जाएगा।'
                : 'Every facility card and AI summary card includes a speaker button. Tapping it uses speech synthesis to read aloud the facility name, doctor availability, and phone number.'
            },
            {
              q: lang === 'hi' ? '4. क्या सेहतरूट का उपयोग बिल्कुल मुफ्त है?' : '4. Is SehatRoute free to use for patients and caregivers?',
              a: lang === 'hi'
                ? 'हाँ, सेहतरूट पूरी तरह मुफ्त है। इसका उद्देश्य ग्रामीण नागरिकों के व्यर्थ सफर और किराए के खर्च को बचाना है।'
                : 'Yes, SehatRoute is 100% free to use. Its mission is to eliminate avoidable travel expenses, wasted bus fares, and lost daily wages.'
            }
          ].map((faq, idx) => (
            <div
              key={idx}
              className="border border-slate-200 rounded-2xl overflow-hidden transition-colors"
            >
              <button
                onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                className="w-full p-4 text-left font-bold text-slate-900 flex items-center justify-between gap-3 bg-slate-50/70 hover:bg-slate-100/70 transition-colors"
              >
                <span className="text-xs sm:text-sm">{faq.q}</span>
                {expandedFaq === idx ? (
                  <ChevronUp className="w-4 h-4 text-teal-800 flex-shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
                )}
              </button>
              {expandedFaq === idx && (
                <div className="p-4 bg-white text-slate-600 leading-relaxed text-xs border-t border-slate-200">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Modals */}
      <FacilityModal
        item={activeItem}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        lang={lang}
        onStartJourney={(it) => {
          setActiveItem(it);
          setIsPlannerOpen(true);
        }}
      />

      <JourneyPlannerModal
        item={activeItem}
        isOpen={isPlannerOpen}
        onClose={() => setIsPlannerOpen(false)}
        lang={lang}
        onPlanSaved={() => {
          if (onPlanJourneySuccess) onPlanJourneySuccess();
        }}
      />

    </div>
  );
};
