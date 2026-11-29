from datetime import datetime, timezone
from typing import Optional, Tuple
from dateutil import parser
from app.models.schemas import (
    AvailabilityReport,
    AvailabilityStatus,
    SourceType,
    ConfirmationStatus,
    ConfidenceBand,
    EvidenceBreakdown
)

# Source Trust Weights
SOURCE_TRUST_SCORES = {
    SourceType.PROVIDER_UPDATE: 100,
    SourceType.STAFF_UPDATE: 85,
    SourceType.PARTNER_FEED: 80,
    SourceType.DEMO_SEED: 65,
    SourceType.USER_SUBMITTED: 35,
    SourceType.UNKNOWN: 10,
}

# Confirmation Weights
CONFIRMATION_SCORES = {
    ConfirmationStatus.PROVIDER_CONFIRMED: 100,
    ConfirmationStatus.FACILITY_REPORTED: 65,
    ConfirmationStatus.USER_SUBMITTED: 35,
    ConfirmationStatus.UNKNOWN: 0,
}

def calculate_freshness_score(reported_at_str: Optional[str], now: Optional[datetime] = None) -> Tuple[int, float]:
    """Calculates freshness score (0-100) and age in hours based on report timestamp."""
    if not reported_at_str:
        return 0, 9999.0
    
    try:
        reported_dt = parser.isoparse(reported_at_str)
        if reported_dt.tzinfo is None:
            reported_dt = reported_dt.replace(tzinfo=timezone.utc)
        
        current_time = now if now else datetime.now(timezone.utc)
        age_hours = max(0.0, (current_time - reported_dt).total_seconds() / 3600.0)
        
        if age_hours <= 6.0:
            return 100, age_hours
        elif age_hours <= 24.0:
            return 85, age_hours
        elif age_hours <= 72.0:
            return 60, age_hours
        elif age_hours <= 168.0:  # 7 days
            return 30, age_hours
        else:
            return 10, age_hours
    except Exception:
        return 0, 9999.0

def calculate_completeness_score(report: AvailabilityReport) -> int:
    """
    Evaluates presence of 4 key attributes:
    1. status
    2. sourceType
    3. reportedAt
    4. validUntil
    """
    fields_present = 0
    if report.status:
        fields_present += 1
    if report.sourceType and report.sourceType != SourceType.UNKNOWN:
        fields_present += 1
    if report.reportedAt:
        fields_present += 1
    if report.validUntil:
        fields_present += 1
        
    if fields_present == 4:
        return 100
    elif fields_present == 3:
        return 70
    elif fields_present == 2:
        return 40
    else:
        return 10

def check_expired(valid_until_str: Optional[str], now: Optional[datetime] = None) -> bool:
    """Checks if the validUntil window has passed."""
    if not valid_until_str:
        return False
    try:
        valid_until_dt = parser.isoparse(valid_until_str)
        if valid_until_dt.tzinfo is None:
            valid_until_dt = valid_until_dt.replace(tzinfo=timezone.utc)
        current_time = now if now else datetime.now(timezone.utc)
        return current_time > valid_until_dt
    except Exception:
        return False

def get_confidence_band(score: int, status: AvailabilityStatus) -> Tuple[ConfidenceBand, str]:
    if status == AvailabilityStatus.UNKNOWN or score == 0:
        return ConfidenceBand.UNKNOWN, "Unknown"
    elif score >= 80:
        return ConfidenceBand.STRONG_EVIDENCE, "Strong evidence (reconfirm before travel)"
    elif score >= 60:
        return ConfidenceBand.MODERATE_EVIDENCE, "Moderate evidence"
    elif score >= 40:
        return ConfidenceBand.LIMITED_EVIDENCE, "Limited evidence"
    else:
        return ConfidenceBand.WEAK_EVIDENCE, "Weak/stale evidence"

def compute_report_confidence(
    report: Optional[AvailabilityReport],
    is_conflicting: bool = False,
    now: Optional[datetime] = None
) -> Tuple[int, ConfidenceBand, str, Optional[EvidenceBreakdown]]:
    """
    Pure deterministic confidence score computation according to 04_AVAILABILITY_AND_AI_SPEC.md.
    Formula: score = round(0.35 * freshness + 0.30 * sourceTrust + 0.25 * confirmation + 0.10 * completeness)
    """
    if not report:
        return 0, ConfidenceBand.UNKNOWN, "Unknown", None
    
    if report.status == AvailabilityStatus.UNKNOWN:
        return 0, ConfidenceBand.UNKNOWN, "Unknown", None
    
    freshness_score, age_hours = calculate_freshness_score(report.reportedAt, now=now)
    source_trust_score = SOURCE_TRUST_SCORES.get(report.sourceType, 10)
    confirmation_score = CONFIRMATION_SCORES.get(report.confirmationStatus, 0)
    completeness_score = calculate_completeness_score(report)
    
    raw_score = (
        0.35 * freshness_score +
        0.30 * source_trust_score +
        0.25 * confirmation_score +
        0.10 * completeness_score
    )
    final_score = int(round(raw_score))
    
    # Check expiry
    is_expired = check_expired(report.validUntil, now=now)
    if is_expired:
        final_score = min(final_score, 20)
    
    # Check conflicting reports
    if is_conflicting:
        final_score = min(final_score, 40)
        
    final_score = max(0, min(100, final_score))
    
    band, band_label = get_confidence_band(final_score, report.status)
    
    breakdown = EvidenceBreakdown(
        freshnessScore=freshness_score,
        sourceTrustScore=source_trust_score,
        confirmationScore=confirmation_score,
        completenessScore=completeness_score,
        ageHours=round(age_hours, 1),
        isExpired=is_expired,
        isConflicting=is_conflicting
    )
    
    return final_score, band, band_label, breakdown
