import math
from typing import Optional, Tuple

def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate the great circle distance between two points in kilometers."""
    R = 6371.0  # Earth's radius in km
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (math.sin(dlat / 2.0) ** 2 +
         math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2.0) ** 2)
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return round(R * c, 1)

def compute_distance_score(distance_km: Optional[float]) -> Tuple[float, Optional[float]]:
    """
    Returns (distance_score, distance_km).
    If distance_km is None, returns neutral 50.0 score.
    If distance <= 5km -> 100
    If distance >= 50km -> 10
    Linear decay between 5km and 50km.
    """
    if distance_km is None:
        return 50.0, None
    
    if distance_km <= 5.0:
        return 100.0, distance_km
    elif distance_km >= 50.0:
        return 10.0, distance_km
    else:
        # linear interpolation from 5km (100) to 50km (10)
        score = 100.0 - ((distance_km - 5.0) / 45.0) * 90.0
        return round(score, 1), distance_km

def compute_rank_score(
    confidence_score: int,
    service_match_score: float = 100.0,  # 100 for exact, 70 for category
    distance_score: float = 50.0
) -> float:
    """
    Formula from PRD:
    rankScore = 0.55 * confidenceScore + 0.25 * serviceMatch + 0.20 * distanceScore
    """
    rank = (0.55 * confidence_score) + (0.25 * service_match_score) + (0.20 * distance_score)
    return round(rank, 2)
