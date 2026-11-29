import {
  IAvailabilityReport,
  AvailabilityStatus,
  SourceType,
  ConfirmationStatus,
} from '../models/AvailabilityReport.js';

export type ConfidenceBand = 'STRONG_EVIDENCE' | 'MODERATE_EVIDENCE' | 'LIMITED_EVIDENCE' | 'WEAK_EVIDENCE' | 'UNKNOWN';

export interface EvidenceBreakdown {
  freshnessScore: number;
  sourceTrustScore: number;
  confirmationScore: number;
  completenessScore: number;
  ageHours: number;
  isExpired: boolean;
  isConflicting: boolean;
}

export interface ConfidenceResult {
  score: number;
  band: ConfidenceBand;
  bandLabel: string;
  breakdown: EvidenceBreakdown | null;
}

const SOURCE_TRUST_SCORES: Record<SourceType, number> = {
  PROVIDER_UPDATE: 100,
  STAFF_UPDATE: 85,
  PARTNER_FEED: 80,
  DEMO_SEED: 65,
  USER_SUBMITTED: 35,
  UNKNOWN: 10,
};

const CONFIRMATION_SCORES: Record<ConfirmationStatus, number> = {
  PROVIDER_CONFIRMED: 100,
  FACILITY_REPORTED: 65,
  USER_SUBMITTED: 35,
  UNKNOWN: 0,
};

export function calculateFreshnessScore(reportedAtStr?: string, now: Date = new Date()): [number, number] {
  if (!reportedAtStr) return [0, 9999];
  try {
    const reportedDate = new Date(reportedAtStr);
    const ageHours = Math.max(0, (now.getTime() - reportedDate.getTime()) / (1000 * 3600));

    if (ageHours <= 6.0) return [100, ageHours];
    if (ageHours <= 24.0) return [85, ageHours];
    if (ageHours <= 72.0) return [60, ageHours];
    if (ageHours <= 168.0) return [30, ageHours]; // 7 days
    return [10, ageHours];
  } catch {
    return [0, 9999];
  }
}

export function calculateCompletenessScore(report: Partial<IAvailabilityReport>): number {
  let fieldsPresent = 0;
  if (report.status) fieldsPresent++;
  if (report.sourceType && report.sourceType !== 'UNKNOWN') fieldsPresent++;
  if (report.reportedAt) fieldsPresent++;
  if (report.validUntil) fieldsPresent++;

  if (fieldsPresent === 4) return 100;
  if (fieldsPresent === 3) return 70;
  if (fieldsPresent === 2) return 40;
  return 10;
}

export function checkExpired(validUntilStr?: string, now: Date = new Date()): boolean {
  if (!validUntilStr) return false;
  try {
    const validUntilDate = new Date(validUntilStr);
    return now.getTime() > validUntilDate.getTime();
  } catch {
    return false;
  }
}

export function getConfidenceBand(score: number, status: AvailabilityStatus): [ConfidenceBand, string] {
  if (status === 'UNKNOWN' || score === 0) {
    return ['UNKNOWN', 'Unknown'];
  }
  if (score >= 80) {
    return ['STRONG_EVIDENCE', 'Strong evidence (reconfirm before travel)'];
  }
  if (score >= 60) {
    return ['MODERATE_EVIDENCE', 'Moderate evidence'];
  }
  if (score >= 40) {
    return ['LIMITED_EVIDENCE', 'Limited evidence'];
  }
  return ['WEAK_EVIDENCE', 'Weak/stale evidence'];
}

export function computeReportConfidence(
  report?: Partial<IAvailabilityReport> | null,
  isConflicting: boolean = false,
  now: Date = new Date()
): ConfidenceResult {
  if (!report || report.status === 'UNKNOWN') {
    return {
      score: 0,
      band: 'UNKNOWN',
      bandLabel: 'Unknown',
      breakdown: null,
    };
  }

  const [freshnessScore, ageHours] = calculateFreshnessScore(report.reportedAt, now);
  const sourceTrustScore = SOURCE_TRUST_SCORES[report.sourceType || 'UNKNOWN'] || 10;
  const confirmationScore = CONFIRMATION_SCORES[report.confirmationStatus || 'UNKNOWN'] || 0;
  const completenessScore = calculateCompletenessScore(report);

  const rawScore =
    0.35 * freshnessScore +
    0.30 * sourceTrustScore +
    0.25 * confirmationScore +
    0.10 * completenessScore;

  let finalScore = Math.round(rawScore);

  const isExpired = checkExpired(report.validUntil, now);
  if (isExpired) {
    finalScore = Math.min(finalScore, 20);
  }

  if (isConflicting || report.status === 'CONFLICTING') {
    finalScore = Math.min(finalScore, 40);
  }

  finalScore = Math.max(0, Math.min(100, finalScore));

  const [band, bandLabel] = getConfidenceBand(finalScore, report.status as AvailabilityStatus);

  const breakdown: EvidenceBreakdown = {
    freshnessScore,
    sourceTrustScore,
    confirmationScore,
    completenessScore,
    ageHours: parseFloat(ageHours.toFixed(1)),
    isExpired,
    isConflicting: isConflicting || report.status === 'CONFLICTING',
  };

  return {
    score: finalScore,
    band,
    bandLabel,
    breakdown,
  };
}
