from app.services.ranking import (
    haversine_distance,
    compute_distance_score,
    compute_rank_score
)

def test_haversine_distance():
    # Distance between Lucknow (26.8467, 80.9462) and Kanpur (26.4499, 80.3319) is ~75 km
    dist = haversine_distance(26.8467, 80.9462, 26.4499, 80.3319)
    assert 70.0 < dist < 85.0

def test_distance_scoring_interpolation():
    # <= 5km -> 100
    s1, _ = compute_distance_score(3.0)
    assert s1 == 100.0
    
    # >= 50km -> 10
    s2, _ = compute_distance_score(60.0)
    assert s2 == 10.0
    
    # None -> neutral 50.0
    s3, d3 = compute_distance_score(None)
    assert s3 == 50.0
    assert d3 is None

def test_rank_score_weighting():
    # rankScore = 0.55 * confidence + 0.25 * serviceMatch + 0.20 * distanceScore
    # 0.55*100 + 0.25*100 + 0.20*100 = 100
    r1 = compute_rank_score(100, 100.0, 100.0)
    assert r1 == 100.0
    
    # Lower confidence reduces rank
    r2 = compute_rank_score(40, 100.0, 100.0)
    assert r2 < r1
