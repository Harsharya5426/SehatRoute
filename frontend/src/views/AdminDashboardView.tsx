import React, { useState, useEffect } from 'react';
import { ShieldAlert, CheckCircle, RefreshCw, AlertTriangle, TrendingUp, Filter, Eye } from 'lucide-react';
import { fetchAdminOverview, reviewReport } from '../api';
import { AdminOverview } from '../types';
import { translations, Language } from '../i18n';

interface AdminDashboardViewProps {
  lang: Language;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({ lang }) => {
  const t = translations[lang];

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AdminOverview | null>(null);
  const [actionMsg, setActionMsg] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetchAdminOverview();
      setData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleReviewAction = async (reportId: string, action: string) => {
    try {
      await reviewReport(reportId, action);
      setActionMsg(`Report ${reportId} marked as ${action}.`);
      await loadData();
    } catch (err: any) {
      alert("Review action failed: " + err.message);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center text-slate-500">
        <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-teal-700" />
        <p>Loading administrative dashboard...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-900 text-white">
            Admin Workspace
          </span>
          <span className="text-xs text-slate-500">Synthetic provenance & quality metrics</span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">{t.admin.title}</h1>
      </div>

      {actionMsg && (
        <div className="mb-6 p-3.5 bg-teal-50 border border-teal-200 rounded-xl text-xs text-teal-800 flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-teal-600 flex-shrink-0" />
          <span>{actionMsg}</span>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
            {t.admin.kpis.facilities}
          </span>
          <span className="text-2xl font-extrabold text-slate-900">{data?.totalFacilities || 0}</span>
          <span className="text-[11px] text-slate-400 block mt-1">Across 6 states</span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
            {t.admin.kpis.services}
          </span>
          <span className="text-2xl font-extrabold text-slate-900">{data?.totalServices || 0}</span>
          <span className="text-[11px] text-slate-400 block mt-1">Diagnostics & OPD</span>
        </div>

        <div className="bg-white rounded-2xl border border-emerald-200 p-4 shadow-sm bg-emerald-50/20">
          <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider block mb-1">
            {t.admin.kpis.fresh}
          </span>
          <span className="text-2xl font-extrabold text-emerald-700">{data?.freshReports || 0}</span>
          <span className="text-[11px] text-emerald-600 block mt-1">Updated &lt;24 hours</span>
        </div>

        <div className="bg-white rounded-2xl border border-amber-200 p-4 shadow-sm bg-amber-50/20">
          <span className="text-[11px] font-bold text-amber-900 uppercase tracking-wider block mb-1">
            {t.admin.kpis.stale}
          </span>
          <span className="text-2xl font-extrabold text-amber-700">{data?.staleReports || 0}</span>
          <span className="text-[11px] text-amber-600 block mt-1">Capped at 20 score</span>
        </div>

        <div className="bg-white rounded-2xl border border-rose-200 p-4 shadow-sm bg-rose-50/20">
          <span className="text-[11px] font-bold text-rose-800 uppercase tracking-wider block mb-1">
            {t.admin.kpis.unverified}
          </span>
          <span className="text-2xl font-extrabold text-rose-700">{data?.unverifiedReports || 0}</span>
          <span className="text-[11px] text-rose-600 block mt-1">Needs confirmation</span>
        </div>

      </div>

      {/* Two Column Layout: Unmet Demand Gaps & Recent Moderation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Service Gaps Table */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">{t.admin.serviceGapsTitle}</h3>
              <p className="text-xs text-slate-500">Searches with zero available facilities or broken machinery</p>
            </div>
            <TrendingUp className="w-4 h-4 text-rose-600" />
          </div>

          <div className="space-y-2.5">
            {data?.serviceGaps && data.serviceGaps.length > 0 ? (
              data.serviceGaps.map((gap, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                  <div>
                    <span className="font-bold text-slate-800">{gap.serviceLocation}</span>
                    <span className="block text-[11px] text-slate-400">Demand signal logged</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 font-bold text-xs">
                    {gap.unmetSearches} unmet searches
                  </span>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-xs text-slate-400">
                No unmet demand events recorded yet. Perform searches to populate this signal.
              </div>
            )}
          </div>
        </div>

        {/* Data Moderation / Recent Updates */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">{t.admin.staleTitle}</h3>
              <p className="text-xs text-slate-500">Review, approve, or mark reports stale</p>
            </div>
            <ShieldAlert className="w-4 h-4 text-amber-600" />
          </div>

          <div className="space-y-2.5 max-h-96 overflow-y-auto">
            {data?.recentUpdates && data.recentUpdates.map((rep) => (
              <div key={rep.reportId} className="p-3 rounded-xl border border-slate-200/80 text-xs flex items-center justify-between gap-3">
                <div className="truncate">
                  <div className="font-bold text-slate-900 truncate">{rep.facilityName}</div>
                  <div className="text-[11px] text-slate-500">
                    {rep.serviceName} • Status: <span className="font-semibold text-slate-700">{rep.status}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                    {rep.sourceType} • {new Date(rep.reportedAt).toLocaleDateString()}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    onClick={() => handleReviewAction(rep.reportId, 'REVIEWED')}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-teal-50 text-teal-800 hover:bg-teal-100 border border-teal-200"
                  >
                    {t.admin.markReviewed}
                  </button>
                  <button
                    onClick={() => handleReviewAction(rep.reportId, 'FLAGGED')}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-50 text-rose-800 hover:bg-rose-100 border border-rose-200"
                  >
                    Flag
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
