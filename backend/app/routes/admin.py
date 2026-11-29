from datetime import datetime, timezone
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query, status
from app.auth.security import require_admin, AuthUser
from app.repositories.store import store
from app.models.schemas import AdminOverviewResponse, SourceType, ConfirmationStatus
from app.services.confidence import calculate_freshness_score, check_expired

router = APIRouter()

@router.get("/admin/overview", response_model=AdminOverviewResponse)
def get_admin_overview(user: AuthUser = Depends(require_admin)):
    """
    Returns administrative overview: KPI counters, data-quality metrics,
    freshness breakdown, and unmet demand signals.
    """
    now = datetime.now(timezone.utc)
    facilities = store.list_facilities()
    services = store.list_services()
    reports = store.get_all_reports()
    events = store.list_search_events()

    fresh_count = 0
    stale_count = 0
    unverified_count = 0

    for rep in reports:
        fresh_score, age_hours = calculate_freshness_score(rep.reportedAt, now=now)
        is_expired = check_expired(rep.validUntil, now=now)
        
        if rep.sourceType == SourceType.USER_SUBMITTED or rep.confirmationStatus == ConfirmationStatus.UNKNOWN:
            unverified_count += 1
            
        if age_hours > 72.0 or is_expired:
            stale_count += 1
        elif age_hours <= 24.0:
            fresh_count += 1

    # Aggregate search gaps (events where noSuitableResult is True)
    gaps_by_service: Dict[str, int] = {}
    for ev in events:
        if ev.noSuitableResult:
            key = f"{ev.serviceId or 'Unknown'} ({ev.state or 'All States'})"
            gaps_by_service[key] = gaps_by_service.get(key, 0) + 1

    service_gaps = [
        {"serviceLocation": k, "unmetSearches": v}
        for k, v in sorted(gaps_by_service.items(), key=lambda item: item[1], reverse=True)[:5]
    ]

    recent_updates = []
    for rep in reports[:8]:
        fac = store.get_facility(rep.facilityId)
        srv = store.get_service(rep.serviceId)
        recent_updates.append({
            "reportId": rep.reportId,
            "facilityId": rep.facilityId,
            "facilityName": fac.name if fac else rep.facilityId,
            "serviceName": srv.name if srv else rep.serviceId,
            "status": rep.status.value,
            "sourceType": rep.sourceType.value,
            "reportedAt": rep.reportedAt,
            "reviewStatus": rep.reviewStatus
        })

    return AdminOverviewResponse(
        totalFacilities=len(facilities),
        totalServices=len(services),
        totalReports=len(reports),
        freshReports=fresh_count,
        staleReports=stale_count,
        unverifiedReports=unverified_count,
        recentUpdates=recent_updates,
        serviceGaps=service_gaps
    )

@router.get("/admin/gaps")
def get_service_gaps(
    state: Optional[str] = Query(None),
    user: AuthUser = Depends(require_admin)
):
    """Returns unmet service demand events filtered by state."""
    events = store.list_search_events()
    filtered = [e for e in events if e.noSuitableResult]
    if state:
        filtered = [e for e in filtered if e.state and e.state.lower() == state.lower()]
    return {
        "totalGaps": len(filtered),
        "events": filtered[:50]
    }

@router.get("/admin/stale-reports")
def get_stale_reports(user: AuthUser = Depends(require_admin)):
    """Returns reports older than 72 hours or past validity window for data moderation."""
    now = datetime.now(timezone.utc)
    reports = store.get_all_reports()
    stale_list = []

    for rep in reports:
        _, age_hours = calculate_freshness_score(rep.reportedAt, now=now)
        is_expired = check_expired(rep.validUntil, now=now)
        if age_hours > 72.0 or is_expired:
            fac = store.get_facility(rep.facilityId)
            srv = store.get_service(rep.serviceId)
            stale_list.append({
                "report": rep,
                "facilityName": fac.name if fac else rep.facilityId,
                "serviceName": srv.name if srv else rep.serviceId,
                "ageHours": round(age_hours, 1),
                "isExpired": is_expired
            })

    return {"count": len(stale_list), "reports": stale_list}

@router.patch("/admin/reports/{reportId}/review")
def review_report(reportId: str, status_action: str = "REVIEWED", user: AuthUser = Depends(require_admin)):
    """Marks a report as reviewed, stale, or flagged."""
    reports = store.get_all_reports()
    for rep in reports:
        if rep.reportId == reportId:
            rep.reviewStatus = status_action
            return {"status": "success", "reportId": reportId, "reviewStatus": status_action}
            
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Report not found.")
