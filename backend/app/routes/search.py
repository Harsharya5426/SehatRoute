import uuid
from datetime import datetime, timezone
from typing import Optional, List
from fastapi import APIRouter, Query, HTTPException, status
from app.config import settings
from app.repositories.store import store
from app.models.schemas import (
    SearchResponse,
    SearchResultItem,
    ExplainRequest,
    ExplainResponse,
    AvailabilityStatus,
    SearchEvent,
    ServiceItem
)
from app.services.confidence import compute_report_confidence
from app.services.ranking import haversine_distance, compute_distance_score, compute_rank_score
from app.services.bedrock import explain_results

router = APIRouter()

@router.get("/services", response_model=List[ServiceItem])
def list_services():
    """Returns all active healthcare services in the catalog."""
    return store.list_services()

@router.get("/search", response_model=SearchResponse)
def search_facilities(
    q: Optional[str] = Query(None, description="Search keyword, e.g. 'ultrasound', 'cbc'"),
    serviceId: Optional[str] = Query(None, description="Exact service ID, e.g. 'SRV-ULTRASOUND'"),
    state: Optional[str] = Query(None, description="State filter"),
    city: Optional[str] = Query(None, description="City filter"),
    facilityType: Optional[str] = Query(None, description="Facility type filter"),
    minConfidence: Optional[int] = Query(0, ge=0, le=100, description="Minimum confidence score"),
    userLat: Optional[float] = Query(None, description="Patient latitude"),
    userLon: Optional[float] = Query(None, description="Patient longitude")
):
    """
    Core search endpoint:
    Finds facilities offering the requested service, calculates evidence confidence deterministically,
    computes distances if coordinates provided, and ranks alternatives.
    """
    # 1. Identify Target Service
    target_service = None
    service_match_score = 100.0
    
    if serviceId:
        target_service = store.get_service(serviceId)
    elif q:
        target_service = store.find_service_by_query(q)
        
    if not target_service:
        # Check if query matches category
        all_services = store.list_services()
        if q:
            q_clean = q.strip().lower()
            matching_cat = [s for s in all_services if q_clean in s.category.lower()]
            if matching_cat:
                target_service = matching_cat[0]
                service_match_score = 70.0
                
    if not target_service:
        # Default to first service if available for demo convenience
        services = store.list_services()
        if services:
            target_service = services[0]
            service_match_score = 70.0

    # 2. Query Facilities
    facilities = store.list_facilities(state=state, city=city)
    if facilityType:
        facilities = [f for f in facilities if f.type.lower() == facilityType.lower()]

    results: List[SearchResultItem] = []
    
    now = datetime.now(timezone.utc)
    
    for fac in facilities:
        # Check latest availability report for this facility and service
        report = store.get_latest_report(fac.facilityId, target_service.serviceId if target_service else "SRV-DEMO")
        
        # Calculate distance
        dist_km = None
        if userLat is not None and userLon is not None and fac.latitude and fac.longitude:
            dist_km = haversine_distance(userLat, userLon, fac.latitude, fac.longitude)
            
        dist_score, _ = compute_distance_score(dist_km)
        
        # Compute deterministic confidence
        conf_score, band, band_label, breakdown = compute_report_confidence(report, now=now)
        
        if conf_score < minConfidence:
            continue
            
        # Calculate overall rank score
        rank = compute_rank_score(
            confidence_score=conf_score,
            service_match_score=service_match_score,
            distance_score=dist_score
        )
        
        status_val = report.status if report else AvailabilityStatus.UNKNOWN
        status_label = status_val.value.replace("_", " ").title()
        
        source_type = report.sourceType if report else "UNKNOWN"
        source_label = source_type.value.replace("_", " ").title() if hasattr(source_type, 'value') else str(source_type)
        
        conf_status = report.confirmationStatus if report else "UNKNOWN"
        conf_label = conf_status.value.replace("_", " ").title() if hasattr(conf_status, 'value') else str(conf_status)

        results.append(SearchResultItem(
            facilityId=fac.facilityId,
            facilityName=fac.name,
            facilityType=fac.type,
            addressLabel=fac.addressLabel,
            phone=fac.phone or "Call facility directly",
            state=fac.state,
            city=fac.city,
            latitude=fac.latitude,
            longitude=fac.longitude,
            serviceId=target_service.serviceId if target_service else "SRV-UNKNOWN",
            serviceName=target_service.name if target_service else (q or "Service"),
            serviceCategory=target_service.category if target_service else "General",
            status=status_val,
            statusLabel=status_label,
            confidenceScore=conf_score,
            confidenceBand=band,
            confidenceBandLabel=band_label,
            sourceType=source_type,
            sourceTypeLabel=source_label,
            confirmationStatus=conf_status,
            confirmationLabel=conf_label,
            reportedAt=report.reportedAt if report else now.isoformat(),
            validUntil=report.validUntil if report else None,
            distanceKm=dist_km,
            quantityBand=report.quantityBand if report else "NOT_APPLICABLE",
            note=report.note if report else None,
            disclaimer="Simulated demo availability; call before travelling.",
            evidenceBreakdown=breakdown,
            rankScore=rank
        ))

    # Sort results by rankScore descending
    results.sort(key=lambda r: r.rankScore, reverse=True)

    # Log search event for aggregate admin insights
    event = SearchEvent(
        eventId=str(uuid.uuid4())[:8],
        eventDate=now.strftime("%Y-%m-%d"),
        serviceId=target_service.serviceId if target_service else "UNKNOWN",
        keyword=q,
        state=state,
        city=city,
        resultCount=len(results),
        noSuitableResult=(len(results) == 0 or all(r.status == AvailabilityStatus.UNAVAILABLE for r in results)),
        createdAt=now.isoformat(),
        isDemoData=True
    )
    store.log_search_event(event)

    return SearchResponse(
        query=q or (target_service.name if target_service else ""),
        dataMode=settings.DATA_MODE,
        totalResults=len(results),
        results=results
    )

@router.post("/search/explain", response_model=ExplainResponse)
def explain_search_results(req: ExplainRequest):
    """
    Explains the top ranked results using Amazon Bedrock or deterministic template fallback.
    Never invents unprovided data.
    """
    service = store.get_service(req.serviceId)
    service_name = service.name if service else req.serviceId
    
    # Retrieve canonical facility records
    ranked_items: List[SearchResultItem] = []
    now = datetime.now(timezone.utc)
    
    for fac_id in req.resultIds:
        fac = store.get_facility(fac_id)
        if not fac:
            continue
        report = store.get_latest_report(fac.facilityId, req.serviceId)
        conf_score, band, band_label, breakdown = compute_report_confidence(report, now=now)
        
        status_val = report.status if report else AvailabilityStatus.UNKNOWN
        source_type = report.sourceType if report else "UNKNOWN"
        conf_status = report.confirmationStatus if report else "UNKNOWN"
        
        ranked_items.append(SearchResultItem(
            facilityId=fac.facilityId,
            facilityName=fac.name,
            facilityType=fac.type,
            addressLabel=fac.addressLabel,
            phone=fac.phone or "",
            state=fac.state,
            city=fac.city,
            serviceId=req.serviceId,
            serviceName=service_name,
            serviceCategory=service.category if service else "General",
            status=status_val,
            statusLabel=status_val.value,
            confidenceScore=conf_score,
            confidenceBand=band,
            confidenceBandLabel=band_label,
            sourceType=source_type,
            sourceTypeLabel=str(source_type),
            confirmationStatus=conf_status,
            confirmationLabel=str(conf_status),
            reportedAt=report.reportedAt if report else now.isoformat(),
            validUntil=report.validUntil if report else None,
            evidenceBreakdown=breakdown,
            rankScore=float(conf_score)
        ))

    return explain_results(service_name, ranked_items, req.language)
