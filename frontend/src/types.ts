export type AvailabilityStatus = 'AVAILABLE' | 'LIMITED' | 'UNAVAILABLE' | 'UNKNOWN' | 'CONFLICTING';
export type SourceType = 'PROVIDER_UPDATE' | 'STAFF_UPDATE' | 'PARTNER_FEED' | 'DEMO_SEED' | 'USER_SUBMITTED' | 'UNKNOWN';
export type ConfirmationStatus = 'PROVIDER_CONFIRMED' | 'FACILITY_REPORTED' | 'USER_SUBMITTED' | 'UNKNOWN';
export type ConfidenceBand = 'STRONG_EVIDENCE' | 'MODERATE_EVIDENCE' | 'LIMITED_EVIDENCE' | 'WEAK_EVIDENCE' | 'UNKNOWN';
export type QuantityBand = 'LOW' | 'MEDIUM' | 'HIGH' | 'NOT_APPLICABLE';
export type UserRole = 'patient' | 'provider' | 'admin';

export interface ServiceItem {
  serviceId: string;
  name: string;
  category: string;
  keywords: string[];
  unit?: string;
  isActive: boolean;
  languageLabels?: Record<string, string>;
}

export interface EvidenceBreakdown {
  freshnessScore: number;
  sourceTrustScore: number;
  confirmationScore: number;
  completenessScore: number;
  ageHours: number;
  isExpired: boolean;
  isConflicting: boolean;
}

export interface SearchResultItem {
  facilityId: string;
  facilityName: string;
  facilityType: string;
  addressLabel: string;
  phone: string;
  state: string;
  city: string;
  latitude?: number;
  longitude?: number;
  serviceId: string;
  serviceName: string;
  serviceCategory: string;
  status: AvailabilityStatus;
  statusLabel: string;
  confidenceScore: number;
  confidenceBand: ConfidenceBand;
  confidenceBandLabel: string;
  sourceType: SourceType;
  sourceTypeLabel: string;
  confirmationStatus: ConfirmationStatus;
  confirmationLabel: string;
  reportedAt: string;
  validUntil?: string;
  distanceKm?: number;
  quantityBand: QuantityBand;
  note?: string;
  disclaimer: string;
  evidenceBreakdown?: EvidenceBreakdown;
  rankScore: number;
}

export interface RecommendationItem {
  facilityId: string;
  facilityName?: string;
  reason: string;
  caveat: string;
}

export interface ExplainResponse {
  summary: string;
  recommendations: RecommendationItem[];
  disclaimer: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface JourneyPlan {
  planId: string;
  userSub: string;
  serviceId: string;
  facilityId: string;
  checklist: ChecklistItem[];
  status: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AvailabilityReport {
  reportId: string;
  facilityId: string;
  serviceId: string;
  status: AvailabilityStatus;
  sourceType: SourceType;
  confirmationStatus: ConfirmationStatus;
  reportedAt: string;
  validUntil?: string;
  quantityBand: QuantityBand;
  note?: string;
  reviewStatus: string;
}

export interface AdminOverview {
  totalFacilities: number;
  totalServices: number;
  totalReports: number;
  freshReports: number;
  staleReports: number;
  unverifiedReports: number;
  recentUpdates: Array<{
    reportId: string;
    facilityId: string;
    facilityName: string;
    serviceName: string;
    status: string;
    sourceType: string;
    reportedAt: string;
    reviewStatus: string;
  }>;
  serviceGaps: Array<{
    serviceLocation: string;
    unmetSearches: number;
  }>;
}

export interface ReferralItem {
  referralId: string;
  fromFacilityId: string;
  toFacilityId: string;
  serviceCategory: string;
  syntheticPatientAlias: string;
  note?: string;
  status: string;
  createdAt: string;
}
