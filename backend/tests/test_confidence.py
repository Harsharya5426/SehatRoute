from datetime import datetime, timezone, timedelta
import pytest
from app.models.schemas import (
    AvailabilityReport,
    AvailabilityStatus,
    SourceType,
    ConfirmationStatus,
    ConfidenceBand,
    QuantityBand
)
from app.services.confidence import (
    compute_report_confidence,
    calculate_freshness_score,
    calculate_completeness_score,
    check_expired
)

def test_fresh_provider_confirmed_high_score():
    now = datetime.now(timezone.utc)
    report = AvailabilityReport(
        reportId="T1",
        facilityId="F1",
        serviceId="S1",
        status=AvailabilityStatus.AVAILABLE,
        sourceType=SourceType.PROVIDER_UPDATE,
        confirmationStatus=ConfirmationStatus.PROVIDER_CONFIRMED,
        reportedBySub="prov-1",
        reportedAt=(now - timedelta(hours=1)).isoformat(),
        validUntil=(now + timedelta(hours=12)).isoformat(),
        quantityBand=QuantityBand.HIGH,
        note="Fresh test"
    )
    score, band, band_label, breakdown = compute_report_confidence(report, now=now)
    # Expected: Freshness (100*0.35) + Source (100*0.30) + Conf (100*0.25) + Comp (100*0.10) = 100
    assert score == 100
    assert band == ConfidenceBand.STRONG_EVIDENCE
    assert breakdown.freshnessScore == 100
    assert breakdown.sourceTrustScore == 100
    assert breakdown.confirmationScore == 100
    assert breakdown.completenessScore == 100

def test_freshness_decay_over_time():
    now = datetime.now(timezone.utc)
    # 0-6h -> 100
    s0, _ = calculate_freshness_score((now - timedelta(hours=2)).isoformat(), now=now)
    assert s0 == 100
    # >6-24h -> 85
    s1, _ = calculate_freshness_score((now - timedelta(hours=12)).isoformat(), now=now)
    assert s1 == 85
    # >24-72h -> 60
    s2, _ = calculate_freshness_score((now - timedelta(hours=36)).isoformat(), now=now)
    assert s2 == 60
    # >72h-7d -> 30
    s3, _ = calculate_freshness_score((now - timedelta(days=4)).isoformat(), now=now)
    assert s3 == 30
    # >7d -> 10
    s4, _ = calculate_freshness_score((now - timedelta(days=10)).isoformat(), now=now)
    assert s4 == 10

def test_expired_report_capped_at_20():
    now = datetime.now(timezone.utc)
    report = AvailabilityReport(
        reportId="T2",
        facilityId="F1",
        serviceId="S1",
        status=AvailabilityStatus.AVAILABLE,
        sourceType=SourceType.PROVIDER_UPDATE,
        confirmationStatus=ConfirmationStatus.PROVIDER_CONFIRMED,
        reportedAt=(now - timedelta(hours=2)).isoformat(),
        validUntil=(now - timedelta(hours=1)).isoformat(),  # EXPIRED
        quantityBand=QuantityBand.HIGH
    )
    score, band, _, breakdown = compute_report_confidence(report, now=now)
    assert breakdown.isExpired is True
    assert score <= 20
    assert band == ConfidenceBand.WEAK_EVIDENCE

def test_conflicting_report_capped_at_40():
    now = datetime.now(timezone.utc)
    report = AvailabilityReport(
        reportId="T3",
        facilityId="F1",
        serviceId="S1",
        status=AvailabilityStatus.CONFLICTING,
        sourceType=SourceType.USER_SUBMITTED,
        confirmationStatus=ConfirmationStatus.USER_SUBMITTED,
        reportedAt=(now - timedelta(hours=2)).isoformat(),
        validUntil=(now + timedelta(hours=12)).isoformat()
    )
    score, band, _, breakdown = compute_report_confidence(report, is_conflicting=True, now=now)
    assert breakdown.isConflicting is True
    assert score <= 40

def test_unknown_or_missing_report_scores_zero():
    score, band, label, breakdown = compute_report_confidence(None)
    assert score == 0
    assert band == ConfidenceBand.UNKNOWN
    assert label == "Unknown"
    assert breakdown is None
