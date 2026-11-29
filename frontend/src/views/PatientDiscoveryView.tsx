import React, { useState, useEffect } from 'react';
import { Search, MapPin, Filter, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';
import { ServiceItem, SearchResultItem, ExplainResponse } from '../types';
import { searchFacilities, explainSearchResults } from '../api';
import { FacilityCard } from '../components/FacilityCard';
import { BedrockExplainCard } from '../components/BedrockExplainCard';
import { FacilityModal } from '../components/FacilityModal';
import { JourneyPlannerModal } from '../components/JourneyPlannerModal';
import { translations, Language } from '../i18n';

interface PatientDiscoveryViewProps {
  services: ServiceItem[];
  lang: Language;
  onPlanJourneySuccess?: () => void;
}

const STATES_CITIES: Record<string, string[]> = {
  "All States": ["All Cities"],
  "Uttar Pradesh": ["All Cities", "Lucknow"],
  "Delhi": ["All Cities", "New Delhi"],
  "Maharashtra": ["All Cities", "Pune", "Mumbai"],
  "Karnataka": ["All Cities", "Bengaluru"],
  "Rajasthan": ["All Cities", "Jaipur"],
  "Bihar": ["All Cities", "Patna"]
};

export const PatientDiscoveryView: React.FC<PatientDiscoveryViewProps> = ({ services, lang, onPlanJourneySuccess }) => {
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

  // Modals
  const [activeItem, setActiveItem] = useState<SearchResultItem | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isPlannerOpen, setIsPlannerOpen] = useState(false);

  // Initial search on mount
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

      // Trigger Bedrock AI explanation if top results exist
      if (data.results.length > 0) {
        setExplaining(true);
        const topIds = data.results.slice(0, 3).map(r => r.facilityId);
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

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    if (category === 'All') {
      executeSearch();
    } else {
      executeSearch(category);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Hero Section */}
      <div className="text-center max-w-3xl mx-auto mb-8">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight mb-3">
          {t.hero.title}
        </h1>
        <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
          {t.hero.subtitle}
        </p>
      </div>

      {/* Main Search Bar & Location Controls */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/90 p-3 sm:p-4 mb-6">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row items-center gap-3">
          
          {/* Query Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.hero.searchPlaceholder}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700 transition-all"
            />
          </div>

          {/* State Selector */}
          <div className="w-full md:w-44 flex items-center gap-1.5 border border-slate-200 rounded-xl px-3 py-2 bg-slate-50/50">
            <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <select
              value={selectedState}
              onChange={(e) => {
                setSelectedState(e.target.value);
                const firstCity = STATES_CITIES[e.target.value]?.[0] || 'All Cities';
                setSelectedCity(firstCity);
              }}
              className="w-full bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
            >
              {Object.keys(STATES_CITIES).map(st => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          {/* City Selector */}
          <div className="w-full md:w-36 flex items-center gap-1.5 border border-slate-200 rounded-xl px-3 py-2 bg-slate-50/50">
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
            >
              {(STATES_CITIES[selectedState] || ["All Cities"]).map(ct => (
                <option key={ct} value={ct}>{ct}</option>
              ))}
            </select>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full md:w-auto px-6 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-bold shadow-sm shadow-teal-700/20 transition-all flex items-center justify-center gap-2 flex-shrink-0"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            <span>{t.hero.findButton}</span>
          </button>

        </form>

        {/* Category Quick Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-3 border-t border-slate-100 mt-3 no-scrollbar">
          {[
            { id: 'All', label: t.categories.all },
            { id: 'Diagnostics', label: t.categories.diagnostics },
            { id: 'Specialists', label: t.categories.specialists },
            { id: 'Medicines', label: t.categories.medicines },
            { id: 'General Care', label: t.categories.general },
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => handleCategorySelect(cat.id)}
              className={`px-3 py-1 rounded-full text-xs font-semibold flex-shrink-0 transition-all ${
                selectedCategory === cat.id
                  ? 'bg-teal-700 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}

          {/* Min Confidence Slider Filter */}
          <div className="ml-auto hidden sm:flex items-center gap-2 text-xs text-slate-500 pl-4 border-l border-slate-200">
            <span>{t.results.minConfidence}:</span>
            <select
              value={minConfidence}
              onChange={(e) => {
                const val = Number(e.target.value);
                setMinConfidence(val);
                executeSearch(query, selectedState, selectedCity);
              }}
              className="text-xs font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 cursor-pointer"
            >
              <option value={0}>Any Score</option>
              <option value={40}>≥ 40 (Limited)</option>
              <option value={60}>≥ 60 (Moderate)</option>
              <option value={80}>≥ 80 (Strong)</option>
            </select>
          </div>
        </div>

      </div>

      {/* Bedrock AI Explanation Card */}
      <BedrockExplainCard
        explanation={explanation}
        loading={explaining}
        lang={lang}
      />

      {/* Results Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="text-sm font-bold text-slate-900">
          <span>{results.length} {t.results.found}</span>
          {selectedCity !== 'All Cities' && <span className="text-slate-500 font-normal"> in {selectedCity}, {selectedState}</span>}
        </div>
        <div className="text-xs text-slate-500 font-medium hidden sm:block">
          {t.results.sortBy}
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map(n => (
            <div key={n} className="bg-white rounded-2xl border border-slate-200 p-5 h-64 animate-pulse">
              <div className="w-24 h-4 bg-slate-200 rounded mb-3" />
              <div className="w-48 h-6 bg-slate-200 rounded mb-2" />
              <div className="w-32 h-4 bg-slate-200 rounded mb-4" />
              <div className="w-full h-20 bg-slate-100 rounded mb-4" />
              <div className="w-full h-8 bg-slate-200 rounded" />
            </div>
          ))}
        </div>
      ) : results.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {results.map(item => (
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
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-md mx-auto">
          <AlertCircle className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h3 className="font-bold text-slate-900 text-base mb-1">No reported facilities found</h3>
          <p className="text-xs text-slate-500 mb-4">
            Try adjusting your search terms, changing the state or city, or lowering the minimum confidence threshold.
          </p>
          <button
            onClick={() => {
              setQuery('ultrasound');
              setSelectedState('Uttar Pradesh');
              setSelectedCity('Lucknow');
              setMinConfidence(0);
              executeSearch('ultrasound', 'Uttar Pradesh', 'Lucknow');
            }}
            className="px-4 py-2 rounded-xl bg-teal-700 text-white text-xs font-bold"
          >
            Reset to Demo Search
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
