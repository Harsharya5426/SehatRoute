import React, { useState, useEffect } from 'react';
import { Stethoscope, CheckCircle, Clock, AlertTriangle, Send, RefreshCw, MapPin, Building, ShieldCheck } from 'lucide-react';
import { fetchProviderFacility, submitProviderReport } from '../api';
import { translations, Language } from '../i18n';

interface ProviderWorkspaceViewProps {
  lang: Language;
}

export const ProviderWorkspaceView: React.FC<ProviderWorkspaceViewProps> = ({ lang }) => {
  const t = translations[lang];

  const [loading, setLoading] = useState(true);
  const [facility, setFacility] = useState<any>(null);
  const [services, setServices] = useState<any[]>([]);

  // Update modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [status, setStatus] = useState('AVAILABLE');
  const [quantityBand, setQuantityBand] = useState('NOT_APPLICABLE');
  const [validUntilHours, setValidUntilHours] = useState('12');
  const [note, setNote] = useState('');
  const [confirmed, setConfirmed] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successBanner, setSuccessBanner] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchProviderFacility('provider');
      setFacility(data.facility);
      setServices(data.services);
      if (data.services.length > 0) {
        setSelectedServiceId(data.services[0].serviceId);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenUpdate = (serviceId?: string) => {
    if (serviceId) setSelectedServiceId(serviceId);
    setSuccessBanner('');
    setIsModalOpen(true);
  };

  const handleSubmitUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmed) {
      alert("Please confirm the verification declaration.");
      return;
    }
    setSubmitting(true);
    try {
      const validUntilDate = new Date();
      validUntilDate.setHours(validUntilDate.getHours() + Number(validUntilHours));

      await submitProviderReport({
        serviceId: selectedServiceId,
        status,
        confirmationStatus: 'PROVIDER_CONFIRMED',
        validUntil: validUntilDate.toISOString(),
        quantityBand,
        note: note || undefined,
      });

      setIsModalOpen(false);
      setSuccessBanner(t.provider.successMsg);
      await loadData();
    } catch (err: any) {
      alert("Failed to submit report: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center text-slate-500">
        <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-teal-700" />
        <p>Loading provider workspace...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Assigned Facility Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
              {t.provider.assignedFacility}
            </span>
            <span className="text-xs text-slate-400 font-mono">ID: {facility?.facilityId}</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">{facility?.name}</h1>
          <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span>{facility?.addressLabel}</span>
            <span>• {facility?.city}, {facility?.state}</span>
          </p>
        </div>

        <button
          onClick={() => handleOpenUpdate()}
          className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold shadow-sm shadow-teal-700/20 flex items-center gap-2 flex-shrink-0"
        >
          <Stethoscope className="w-4 h-4" />
          <span>{t.provider.updateStatusModalTitle}</span>
        </button>
      </div>

      {/* Success Notification */}
      {successBanner && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span className="font-semibold">{successBanner}</span>
        </div>
      )}

      {/* Services Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Facility Service Status Roster</h2>
          <span className="text-xs text-slate-500 font-medium">{services.length} services configured</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200/80">
              <tr>
                <th className="px-6 py-3.5">Service Name</th>
                <th className="px-6 py-3.5">Category</th>
                <th className="px-6 py-3.5">Reported Status</th>
                <th className="px-6 py-3.5">Stock / Band</th>
                <th className="px-6 py-3.5">Last Updated</th>
                <th className="px-6 py-3.5">Provider Note</th>
                <th className="px-6 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {services.map((srv) => (
                <tr key={srv.serviceId} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-900">{srv.serviceName}</td>
                  <td className="px-6 py-4 text-slate-500">{srv.category}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        srv.latestStatus === 'AVAILABLE'
                          ? 'bg-teal-50 text-teal-800 border-teal-200'
                          : srv.latestStatus === 'LIMITED'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : srv.latestStatus === 'UNAVAILABLE'
                          ? 'bg-rose-50 text-rose-800 border-rose-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {srv.latestStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-600">{srv.quantityBand}</td>
                  <td className="px-6 py-4 text-slate-500">
                    {srv.lastReportedAt ? new Date(srv.lastReportedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'No report'}
                  </td>
                  <td className="px-6 py-4 max-w-xs truncate text-slate-500 italic">
                    {srv.note || '—'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleOpenUpdate(srv.serviceId)}
                      className="px-3 py-1 rounded-lg text-xs font-semibold text-teal-700 hover:bg-teal-50 border border-teal-200 transition-colors"
                    >
                      Update
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Update Availability Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 relative">
            <h3 className="text-lg font-bold text-slate-900 mb-4">{t.provider.updateStatusModalTitle}</h3>

            <form onSubmit={handleSubmitUpdate} className="space-y-4 text-xs">
              
              {/* Service Select */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">{t.provider.serviceLabel}</label>
                <select
                  value={selectedServiceId}
                  onChange={(e) => setSelectedServiceId(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-medium focus:ring-2 focus:ring-teal-700"
                >
                  {services.map(s => (
                    <option key={s.serviceId} value={s.serviceId}>
                      {s.serviceName} ({s.category})
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Select */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">{t.provider.statusLabel}</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-medium focus:ring-2 focus:ring-teal-700"
                >
                  <option value="AVAILABLE">AVAILABLE — Reported fully operational</option>
                  <option value="LIMITED">LIMITED — Low slots / Emergency cases only</option>
                  <option value="UNAVAILABLE">UNAVAILABLE — Service or machine down</option>
                  <option value="UNKNOWN">UNKNOWN — Attendance unconfirmed</option>
                </select>
              </div>

              {/* Quantity Band */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">{t.provider.quantityLabel}</label>
                <select
                  value={quantityBand}
                  onChange={(e) => setQuantityBand(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-medium focus:ring-2 focus:ring-teal-700"
                >
                  <option value="NOT_APPLICABLE">Not Applicable (Consultation/Facility)</option>
                  <option value="HIGH">High Stock / Ample Capacity</option>
                  <option value="MEDIUM">Medium Stock / Moderate Queue</option>
                  <option value="LOW">Low Stock / Urgent Only</option>
                </select>
              </div>

              {/* Valid Until Window */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">{t.provider.validUntilLabel}</label>
                <select
                  value={validUntilHours}
                  onChange={(e) => setValidUntilHours(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-medium focus:ring-2 focus:ring-teal-700"
                >
                  <option value="6">Next 6 Hours (Morning Shift)</option>
                  <option value="12">Next 12 Hours (Today)</option>
                  <option value="24">Next 24 Hours</option>
                  <option value="72">Next 3 Days</option>
                </select>
              </div>

              {/* Verification Notes */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">{t.provider.notesLabel}</label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={2}
                  placeholder="E.g. Dr. Kulkarni on duty till 6pm. 4 tokens remaining for ultrasound."
                  className="w-full p-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-700"
                />
              </div>

              {/* Confirmation Declaration */}
              <label className="flex items-start gap-2 p-2.5 bg-teal-50/70 border border-teal-200 rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  className="mt-0.5 rounded border-teal-300 text-teal-700 focus:ring-teal-600"
                />
                <span className="text-[11px] text-teal-950 font-medium">
                  {t.provider.confirmDeclaration}
                </span>
              </label>

              {/* Modal Actions */}
              <div className="flex items-center gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {t.provider.cancelButton}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold flex items-center justify-center gap-2 shadow-sm"
                >
                  {submitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  <span>{t.provider.saveButton}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
