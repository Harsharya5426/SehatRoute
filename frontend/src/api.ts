import {
  SearchResultItem,
  ServiceItem,
  ExplainResponse,
  JourneyPlan,
  AdminOverview,
  UserRole,
  ReferralItem
} from './types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export function getAuthHeaders(role: UserRole) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Demo-Role': role,
  };
  if (role === 'provider') {
    headers['X-Demo-User'] = 'provider-001';
  } else if (role === 'admin') {
    headers['X-Demo-User'] = 'admin-001';
  } else {
    headers['X-Demo-User'] = 'patient-001';
  }
  return headers;
}

export async function fetchServices(): Promise<ServiceItem[]> {
  try {
    const res = await fetch(`${API_BASE}/services`);
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn("Backend fetchServices failed, using fallback:", err);
    return [
      { serviceId: "SRV-ULTRASOUND", name: "Ultrasound (Abdomen / Pelvis)", category: "Diagnostics", keywords: ["ultrasound"], isActive: true },
      { serviceId: "SRV-CBC", name: "CBC Blood Test", category: "Diagnostics", keywords: ["cbc", "blood"], isActive: true },
      { serviceId: "SRV-CARDIOLOGY", name: "Cardiologist Consultation", category: "Specialists", keywords: ["heart"], isActive: true },
      { serviceId: "SRV-ICU-BED", name: "ICU Bed with Ventilator", category: "General Care", keywords: ["icu"], isActive: true },
      { serviceId: "SRV-PARACETAMOL", name: "Paracetamol 500mg Tablets", category: "Medicines", keywords: ["paracetamol"], isActive: true },
    ];
  }
}

export async function searchFacilities(params: {
  q?: string;
  serviceId?: string;
  state?: string;
  city?: string;
  minConfidence?: number;
  userLat?: number;
  userLon?: number;
}): Promise<{ query: string; totalResults: number; results: SearchResultItem[] }> {
  try {
    const qParams = new URLSearchParams();
    if (params.q) qParams.append('q', params.q);
    if (params.serviceId) qParams.append('serviceId', params.serviceId);
    if (params.state) qParams.append('state', params.state);
    if (params.city) qParams.append('city', params.city);
    if (params.minConfidence !== undefined) qParams.append('minConfidence', params.minConfidence.toString());
    if (params.userLat !== undefined) qParams.append('userLat', params.userLat.toString());
    if (params.userLon !== undefined) qParams.append('userLon', params.userLon.toString());

    const res = await fetch(`${API_BASE}/search?${qParams.toString()}`);
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn("Backend searchFacilities failed:", err);
    return { query: params.q || '', totalResults: 0, results: [] };
  }
}

export async function explainSearchResults(
  serviceId: string,
  resultIds: string[],
  language: string = 'en'
): Promise<ExplainResponse> {
  try {
    const res = await fetch(`${API_BASE}/search/explain`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ serviceId, resultIds, language }),
    });
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn("Bedrock explanation API failed, using client fallback:", err);
    return {
      summary: "First-ranked option has the freshest provider-confirmed report. Contact the facility directly before departing.",
      recommendations: resultIds.map(id => ({
        facilityId: id,
        reason: "Calculated from deterministic evidence scoring.",
        caveat: "Call facility to reconfirm doctor/technician availability."
      })),
      disclaimer: "Simulated demo data. Availability is not guaranteed. Call before travelling."
    };
  }
}

export async function fetchProviderFacility(role: UserRole = 'provider') {
  const res = await fetch(`${API_BASE}/provider/facility`, {
    headers: getAuthHeaders(role),
  });
  if (!res.ok) throw new Error(`Failed to fetch provider facility: ${res.status}`);
  return await res.json();
}

export async function submitProviderReport(
  payload: {
    serviceId: string;
    status: string;
    confirmationStatus?: string;
    validUntil?: string;
    quantityBand?: string;
    note?: string;
  },
  role: UserRole = 'provider'
) {
  const res = await fetch(`${API_BASE}/provider/reports`, {
    method: 'POST',
    headers: getAuthHeaders(role),
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Report submission failed: ${res.status}`);
  return await res.json();
}

export async function createJourneyPlan(payload: {
  serviceId: string;
  facilityId: string;
  notes?: string;
}): Promise<JourneyPlan> {
  const res = await fetch(`${API_BASE}/journeys`, {
    method: 'POST',
    headers: getAuthHeaders('patient'),
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Failed to create journey plan: ${res.status}`);
  return await res.json();
}

export async function fetchUserJourneys(): Promise<JourneyPlan[]> {
  try {
    const res = await fetch(`${API_BASE}/journeys`, {
      headers: getAuthHeaders('patient'),
    });
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn("fetchUserJourneys error:", err);
    return [];
  }
}

export async function updateJourneyPlan(planId: string, payload: Partial<JourneyPlan>): Promise<JourneyPlan> {
  const res = await fetch(`${API_BASE}/journeys/${planId}`, {
    method: 'PATCH',
    headers: getAuthHeaders('patient'),
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Failed to update journey: ${res.status}`);
  return await res.json();
}

export async function fetchAdminOverview(): Promise<AdminOverview> {
  const res = await fetch(`${API_BASE}/admin/overview`, {
    headers: getAuthHeaders('admin'),
  });
  if (!res.ok) throw new Error(`Failed to fetch admin overview: ${res.status}`);
  return await res.json();
}

export async function reviewReport(reportId: string, statusAction: string = 'REVIEWED') {
  const res = await fetch(`${API_BASE}/admin/reports/${reportId}/review?status_action=${statusAction}`, {
    method: 'PATCH',
    headers: getAuthHeaders('admin'),
  });
  if (!res.ok) throw new Error(`Failed to review report: ${res.status}`);
  return await res.json();
}

export async function fetchReferrals(): Promise<ReferralItem[]> {
  try {
    const res = await fetch(`${API_BASE}/referrals`, {
      headers: getAuthHeaders('patient'),
    });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export async function createReferral(payload: {
  fromFacilityId: string;
  toFacilityId: string;
  serviceCategory: string;
  syntheticPatientAlias: string;
  note?: string;
}): Promise<ReferralItem> {
  const res = await fetch(`${API_BASE}/referrals`, {
    method: 'POST',
    headers: getAuthHeaders('patient'),
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Failed to create referral: ${res.status}`);
  return await res.json();
}
