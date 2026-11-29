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
      <div className="bg-rose-50 border border-rose-200/80 rounded-2xl p-3 mb-6 flex flex-wrap items-center justify-between gap-3 text-xs">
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

      {/* 2. Hero Section */}
      <div className="text-center max-w-3xl mx-auto mb-6">
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-snug mb-2">
          {t.hero.title}
        </h1>
        <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-medium">
          {t.hero.subtitle}
        </p>
      </div>

      {/* 3. Easy 3-Step Guide for Rural Citizens */}
      <div className="bg-teal-900 text-white rounded-2xl p-5 mb-8 shadow-sm">
        <div className="flex items-center justify-between mb-3 border-b border-teal-800/80 pb-2">
          <span className="text-[11px] font-bold tracking-wider uppercase bg-teal-800 px-2.5 py-0.5 rounded-full text-amber-300">
            {t.howItWorks.badge}
          </span>
          <span className="text-xs text-teal-200 font-medium">{t.howItWorks.title}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="bg-teal-800/60 rounded-xl p-3 border border-teal-700/50">
            <div className="font-extrabold text-amber-300 text-sm mb-1">{t.howItWorks.step1Title}</div>
            <p className="text-teal-100/90 leading-relaxed text-[11px]">{t.howItWorks.step1Desc}</p>
          </div>
          <div className="bg-teal-800/60 rounded-xl p-3 border border-teal-700/50">
            <div className="font-extrabold text-amber-300 text-sm mb-1">{t.howItWorks.step2Title}</div>
            <p className="text-teal-100/90 leading-relaxed text-[11px]">{t.howItWorks.step2Desc}</p>
          </div>
          <div className="bg-teal-800/60 rounded-xl p-3 border border-teal-700/50">
            <div className="font-extrabold text-amber-300 text-sm mb-1">{t.howItWorks.step3Title}</div>
            <p className="text-teal-100/90 leading-relaxed text-[11px]">{t.howItWorks.step3Desc}</p>
          </div>
        </div>
      </div>

      {/* 4. Common Rural Health Needs Touch Grid */}
      <div className="mb-6">
        <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
          {t.quickCategories.title}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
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
                className={`p-3 rounded-xl border text-left flex flex-col justify-between hover:shadow-md transition-all active:scale-95 ${item.color}`}
              >
                <Icon className="w-5 h-5 mb-2 opacity-80" />
                <span className="font-bold text-xs leading-snug">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Main Search Bar & Location Selectors */}
      <div className="bg-white rounded-2xl shadow-sm border-2 border-slate-200 p-3.5 sm:p-5 mb-6">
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
        <div className="flex items-center gap-1.5 overflow-x-auto pt-3 border-t border-slate-100 mt-3.5 no-scrollbar">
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
              className={`px-3 py-1.5 rounded-full text-xs font-bold flex-shrink-0 transition-all ${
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
        <div className="relative mb-6">
          <BedrockExplainCard explanation={explanation} loading={explaining} lang={lang} />
          {/* Audio Play Button */}
          <button
            onClick={toggleSpeakSummary}
            className="absolute top-4 right-4 px-3 py-1.5 rounded-xl bg-white shadow-sm border border-teal-200 text-teal-800 text-xs font-bold flex items-center gap-1.5 hover:bg-teal-50 transition-colors"
          >
            {isSpeakingSummary ? <VolumeX className="w-4 h-4 text-rose-600" /> : <Volume2 className="w-4 h-4 text-teal-700" />}
            <span>{isSpeakingSummary ? 'बंद करें (Stop)' : t.results.listenVoice}</span>
          </button>
        </div>
      )}

      {/* 7. Results Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="text-sm font-extrabold text-slate-900">
          <span>{results.length} {t.results.found}</span>
          {selectedCity !== 'All Cities' && (
            <span className="text-teal-800 font-bold"> in {selectedCity}, {selectedState}</span>
          )}
        </div>
        <div className="text-xs text-slate-500 font-medium hidden sm:block">
          {t.results.sortBy}
        </div>
      </div>

      {/* 8. Results Grid */}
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
