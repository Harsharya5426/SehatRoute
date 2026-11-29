import { describe, it, expect } from 'vitest';
import { haversineDistance, computeDistanceScore, computeRankScore } from '../services/ranking.js';

describe('Ranking and Distance Calculation', () => {
  it('should compute approximate Haversine distance between coordinates', () => {
    // Distance between Lucknow (26.8467, 80.9462) and Kanpur (26.4499, 80.3319) is ~75 km
    const dist = haversineDistance(26.8467, 80.9462, 26.4499, 80.3319);
    expect(dist).toBeGreaterThan(70.0);
    expect(dist).toBeLessThan(85.0);
  });

  it('should handle distance scoring decay', () => {
    const [s1] = computeDistanceScore(3.0);
    expect(s1).toBe(100.0);

    const [s2] = computeDistanceScore(60.0);
    expect(s2).toBe(10.0);

    const [s3, d3] = computeDistanceScore(null);
    expect(s3).toBe(50.0);
    expect(d3).toBeNull();
  });

  it('should weigh 55% confidence, 25% service match, and 20% distance', () => {
    // 0.55*100 + 0.25*100 + 0.20*100 = 100
    const r1 = computeRankScore(100, 100.0, 100.0);
    expect(r1).toBe(100.0);

    const r2 = computeRankScore(40, 100.0, 100.0);
    expect(r2).toBeLessThan(r1);
  });
});
