import React, { useState, useEffect } from 'react';
import { Send, FileText, CheckCircle, RefreshCw, AlertCircle, ArrowRight } from 'lucide-react';
import { fetchReferrals, createReferral } from '../api';
import { ReferralItem } from '../types';
import { translations, Language } from '../i18n';

interface ReferralRelayViewProps {
  lang: Language;
}

export const ReferralRelayView: React.FC<ReferralRelayViewProps> = ({ lang }) => {
  const t = translations[lang];

  const [referrals, setReferrals] = useState<ReferralItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Form state
  const [fromFacility, setFromFacility] = useState('FAC-002 (Hazratganj CHC)');
  const [toFacility, setToFacility] = useState('FAC-001 (Awadh District Hub)');
  const [patientAlias, setPatientAlias] = useState('Synthetic Patient PT-904');
  const [category, setCategory] = useState('Diagnostics - Ultrasound');
  const [note, setNote] = useState('Suspected abdominal obstruction; urgently requires ultrasound.');
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchReferrals();
      setReferrals(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const created = await createReferral({
        fromFacilityId: fromFacility,
        toFacilityId: toFacility,
        serviceCategory: category,
        syntheticPatientAlias: patientAlias,
        note,
      });
      setReferrals([created, ...referrals]);
      setNote('');
      alert("Referral created in demo system!");
    } catch (err: any) {
      alert("Referral creation failed: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
            Care Continuity
          </span>
          <span className="text-xs text-slate-500">Synthetic handoff coordination</span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Referral Relay (Demo)</h1>
      </div>

      {/* Mandatory Non-Clinical Banner */}
      <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-xs text-amber-900 mb-8 flex items-start gap-3">
        <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
        <div>
          <span className="font-bold">Demo referral coordination workflow.</span>
          <p className="mt-0.5 text-amber-800">
            This module is a prototype demonstration for facility-to-facility handoff coordination. It is not connected to a live hospital information system or real patient records.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Create Referral Form */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 lg:col-span-1">
          <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Send className="w-4 h-4 text-teal-700" />
            <span>Create Demo Referral</span>
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Originating Facility</label>
              <input
                type="text"
                value={fromFacility}
                onChange={(e) => setFromFacility(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Destination Facility</label>
              <input
                type="text"
                value={toFacility}
                onChange={(e) => setToFacility(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Synthetic Patient Alias</label>
              <input
                type="text"
                value={patientAlias}
                onChange={(e) => setPatientAlias(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Service / Specialty Needed</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Clinical Note / Reason</label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                className="w-full p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold flex items-center justify-center gap-2 shadow-sm"
            >
              {submitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>Issue Referral Relay</span>
            </button>
          </form>
        </div>

        {/* Existing Referrals List */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 lg:col-span-2">
          <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
            <FileText className="w-4 h-4 text-teal-700" />
            <span>Active Referral Relays ({referrals.length})</span>
          </h2>

          {loading ? (
            <p className="text-xs text-slate-500">Loading referrals...</p>
          ) : referrals.length === 0 ? (
            <p className="text-xs text-slate-400">No active referrals recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {referrals.map((ref) => (
                <div key={ref.referralId} className="p-4 rounded-xl border border-slate-200 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-[11px] text-slate-400">{ref.referralId}</span>
                      <span className="px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 font-bold text-[11px]">
                        {ref.status}
                      </span>
                    </div>
                    <div className="font-bold text-slate-900 text-sm">{ref.syntheticPatientAlias}</div>
                    <div className="text-slate-500 mt-0.5">
                      {ref.fromFacilityId} <span className="font-bold text-slate-800">→</span> {ref.toFacilityId}
                    </div>
                    {ref.note && <div className="text-slate-600 mt-1 italic text-[11px]">"{ref.note}"</div>}
                  </div>

                  <span className="text-[11px] text-slate-400">
                    {new Date(ref.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
