export function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371.0; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180.0;
  const dLon = ((lon2 - lon1) * Math.PI) / 180.0;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180.0) *
      Math.cos((lat2 * Math.PI) / 180.0) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(1));
}

export function computeDistanceScore(distanceKm?: number | null): [number, number | null] {
  if (distanceKm === null || distanceKm === undefined) {
    return [50.0, null];
  }
  if (distanceKm <= 5.0) {
    return [100.0, distanceKm];
  }
  if (distanceKm >= 50.0) {
    return [10.0, distanceKm];
  }
  // Linear decay between 5km (100) and 50km (10)
  const score = 100.0 - ((distanceKm - 5.0) / 45.0) * 90.0;
  return [parseFloat(score.toFixed(1)), distanceKm];
}

export function computeRankScore(
  confidenceScore: number,
  serviceMatchScore: number = 100.0,
  distanceScore: number = 50.0
): number {
  const rank = 0.55 * confidenceScore + 0.25 * serviceMatchScore + 0.20 * distanceScore;
  return parseFloat(rank.toFixed(2));
}
