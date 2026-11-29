import React, { useState, useEffect } from 'react';
import { Compass, CheckCircle2, Clock, CheckSquare, Plus, RefreshCw, AlertCircle } from 'lucide-react';
import { fetchUserJourneys, updateJourneyPlan } from '../api';
import { JourneyPlan } from '../types';
import { translations, Language } from '../i18n';

interface MyJourneysViewProps {
  lang: Language;
}

export const MyJourneysView: React.FC<MyJourneysViewProps> = ({ lang }) => {
  const t = translations[lang];

  const [loading, setLoading] = useState(true);
  const [journeys, setJourneys] = useState<JourneyPlan[]>([]);

  const loadJourneys = async () => {
    setLoading(true);
    try {
      const plans = await fetchUserJourneys();
      setJourneys(plans);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJourneys();
  }, []);

  const toggleItem = async (plan: JourneyPlan, itemIdx: number) => {
    const updatedChecklist = [...plan.checklist];
    updatedChecklist[itemIdx].completed = !updatedChecklist[itemIdx].completed;

    const allCompleted = updatedChecklist.every(it => it.completed);
    const newStatus = allCompleted ? 'Completed' : 'Ready to confirm';

    try {
      const updated = await updateJourneyPlan(plan.planId, {
        checklist: updatedChecklist,
        status: newStatus,
      });

      setJourneys(journeys.map(j => j.planId === updated.planId ? updated : j));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center text-slate-500">
        <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-teal-700" />
        <p>Loading journey plans...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
            Pre-Travel Preparation
          </span>
          <span className="text-xs text-slate-500">Saved verification checklists</span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">My Journey Plans</h1>
      </div>

      {journeys.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-md mx-auto">
          <Compass className="w-10 h-10 text-teal-700 mx-auto mb-3" />
          <h3 className="font-bold text-slate-900 text-base mb-1">No journey plans saved yet</h3>
          <p className="text-xs text-slate-500 mb-4">
            Search for a service in the Discovery tab and click "Plan Journey" to generate a pre-travel preparation checklist.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {journeys.map((plan) => {
            const completedCount = plan.checklist.filter(c => c.completed).length;
            const progressPct = plan.checklist.length > 0 ? Math.round((completedCount / plan.checklist.length) * 100) : 0;

            return (
              <div key={plan.planId} className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 flex flex-col justify-between">
                
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-mono text-slate-400">{plan.planId}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      plan.status === 'Completed'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}>
                      {plan.status}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-base mb-1">{plan.serviceId}</h3>
                  <p className="text-xs text-slate-500 mb-4">Facility: <span className="font-semibold text-slate-700">{plan.facilityId}</span></p>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                      <span>Checklist Completion</span>
                      <span>{progressPct}% ({completedCount}/{plan.checklist.length})</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-teal-700 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Interactive Checklist */}
                  <div className="space-y-2 mb-4 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    {plan.checklist.map((it, idx) => (
                      <label
                        key={it.id || idx}
                        className={`flex items-start gap-2.5 p-1.5 rounded-lg cursor-pointer text-xs transition-colors ${
                          it.completed ? 'bg-teal-50 text-teal-900 font-medium' : 'text-slate-700 hover:bg-white'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={it.completed}
                          onChange={() => toggleItem(plan, idx)}
                          className="mt-0.5 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                        />
                        <span className={it.completed ? 'line-through opacity-75' : ''}>{it.text}</span>
                      </label>
                    ))}
                  </div>

                  {plan.notes && (
                    <p className="text-xs text-slate-600 italic bg-amber-50/60 p-2.5 rounded-lg border border-amber-100 mb-3">
                      Notes: "{plan.notes}"
                    </p>
                  )}
                </div>

                <div className="text-[11px] text-slate-400 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span>Created: {new Date(plan.createdAt).toLocaleDateString()}</span>
                  <span className="text-teal-700 font-semibold">Simulated Plan</span>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
