import { describe, it, expect } from 'vitest';
import {
  computeReportConfidence,
  calculateFreshnessScore,
} from '../services/confidence.js';

describe('Deterministic Confidence Scoring Engine', () => {
  it('should give 100/100 score to fresh provider-confirmed reports', () => {
    const now = new Date();
    const report = {
      reportId: 'T1',
      facilityId: 'F1',
      serviceId: 'S1',
      status: 'AVAILABLE' as const,
      sourceType: 'PROVIDER_UPDATE' as const,
      confirmationStatus: 'PROVIDER_CONFIRMED' as const,
      reportedAt: new Date(now.getTime() - 1 * 3600 * 1000).toISOString(),
      validUntil: new Date(now.getTime() + 12 * 3600 * 1000).toISOString(),
      quantityBand: 'HIGH' as const,
    };

    const res = computeReportConfidence(report, false, now);
    expect(res.score).toBe(100);
    expect(res.band).toBe('STRONG_EVIDENCE');
    expect(res.breakdown?.freshnessScore).toBe(100);
    expect(res.breakdown?.sourceTrustScore).toBe(100);
    expect(res.breakdown?.confirmationScore).toBe(100);
    expect(res.breakdown?.completenessScore).toBe(100);
  });

  it('should correctly decay freshness score over time', () => {
    const now = new Date();
    const [s0] = calculateFreshnessScore(new Date(now.getTime() - 2 * 3600 * 1000).toISOString(), now);
    expect(s0).toBe(100);

    const [s1] = calculateFreshnessScore(new Date(now.getTime() - 12 * 3600 * 1000).toISOString(), now);
    expect(s1).toBe(85);

    const [s2] = calculateFreshnessScore(new Date(now.getTime() - 36 * 3600 * 1000).toISOString(), now);
    expect(s2).toBe(60);

    const [s3] = calculateFreshnessScore(new Date(now.getTime() - 4 * 24 * 3600 * 1000).toISOString(), now);
    expect(s3).toBe(30);

    const [s4] = calculateFreshnessScore(new Date(now.getTime() - 10 * 24 * 3600 * 1000).toISOString(), now);
    expect(s4).toBe(10);
  });

  it('should cap score at 20 when report validUntil has expired', () => {
    const now = new Date();
    const report = {
      reportId: 'T2',
      facilityId: 'F1',
      serviceId: 'S1',
      status: 'AVAILABLE' as const,
      sourceType: 'PROVIDER_UPDATE' as const,
      confirmationStatus: 'PROVIDER_CONFIRMED' as const,
      reportedAt: new Date(now.getTime() - 2 * 3600 * 1000).toISOString(),
      validUntil: new Date(now.getTime() - 1 * 3600 * 1000).toISOString(), // EXPIRED
    };

    const res = computeReportConfidence(report, false, now);
    expect(res.breakdown?.isExpired).toBe(true);
    expect(res.score).toBeLessThanOrEqual(20);
    expect(res.band).toBe('WEAK_EVIDENCE');
  });

  it('should cap score at 40 when conflicting reports are detected', () => {
    const now = new Date();
    const report = {
      reportId: 'T3',
      facilityId: 'F1',
      serviceId: 'S1',
      status: 'CONFLICTING' as const,
      sourceType: 'USER_SUBMITTED' as const,
      confirmationStatus: 'USER_SUBMITTED' as const,
      reportedAt: new Date(now.getTime() - 2 * 3600 * 1000).toISOString(),
      validUntil: new Date(now.getTime() + 12 * 3600 * 1000).toISOString(),
    };

    const res = computeReportConfidence(report, true, now);
    expect(res.breakdown?.isConflicting).toBe(true);
    expect(res.score).toBeLessThanOrEqual(40);
  });

  it('should return score 0 and UNKNOWN band for missing or unknown reports', () => {
    const res = computeReportConfidence(null);
    expect(res.score).toBe(0);
    expect(res.band).toBe('UNKNOWN');
    expect(res.breakdown).toBeNull();
  });
});
