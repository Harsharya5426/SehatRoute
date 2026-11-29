import uuid
from datetime import datetime, timezone
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from app.auth.security import require_provider, AuthUser
from app.repositories.store import store
from app.models.schemas import (
    ProviderReportCreate,
    AvailabilityReport,
    SourceType,
    ConfirmationStatus
)

router = APIRouter()

@router.get("/provider/facility")
def get_provider_facility(user: AuthUser = Depends(require_provider)):
    """Returns the facility assigned to this authenticated healthcare provider."""
    facility_id = user.assignedFacilityId or "FAC-001"
    facility = store.get_facility(facility_id)
    if not facility:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Assigned facility '{facility_id}' not found."
        )
        
    services = store.list_services()
    service_status_list = []
    
    for srv in services:
        latest = store.get_latest_report(facility.facilityId, srv.serviceId)
        service_status_list.append({
            "serviceId": srv.serviceId,
            "serviceName": srv.name,
            "category": srv.category,
            "latestStatus": latest.status if latest else "UNKNOWN",
            "quantityBand": latest.quantityBand if latest else "NOT_APPLICABLE",
            "lastReportedAt": latest.reportedAt if latest else None,
            "validUntil": latest.validUntil if latest else None,
            "note": latest.note if latest else None
        })
        
    return {
        "facility": facility,
        "services": service_status_list
    }

@router.get("/provider/reports", response_model=List[AvailabilityReport])
def get_provider_reports(user: AuthUser = Depends(require_provider)):
    """Returns recent availability reports for the assigned facility."""
    facility_id = user.assignedFacilityId or "FAC-001"
    return store.get_all_reports_for_facility(facility_id)

@router.post("/provider/reports", response_model=AvailabilityReport, status_code=status.HTTP_201_CREATED)
def submit_availability_report(
    req: ProviderReportCreate,
    user: AuthUser = Depends(require_provider)
):
    """
    Submits an availability update for the provider's assigned facility.
    Provider cannot update another facility.
    """
    facility_id = user.assignedFacilityId or "FAC-001"
    facility = store.get_facility(facility_id)
    if not facility:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Authenticated provider has no valid assigned facility."
        )

    # Validate service exists
    service = store.get_service(req.serviceId)
    if not service:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Service '{req.serviceId}' not found."
        )

    now = datetime.now(timezone.utc)
    report_id = f"REP-{int(now.timestamp())}-{uuid.uuid4().hex[:4].upper()}"

    new_report = AvailabilityReport(
        reportId=report_id,
        facilityId=facility_id,
        serviceId=req.serviceId,
        status=req.status,
        sourceType=SourceType.PROVIDER_UPDATE,
        confirmationStatus=req.confirmationStatus,
        reportedBySub=user.sub,
        reportedAt=now.isoformat(),
        validUntil=req.validUntil,
        quantityBand=req.quantityBand,
        note=req.note,
        isDemoData=True,
        reviewStatus="REVIEWED"
    )

    store.add_report(new_report)
    return new_report
