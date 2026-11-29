import uuid
from datetime import datetime, timezone
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from app.auth.security import get_current_user, AuthUser
from app.repositories.store import store
from app.models.schemas import (
    JourneyPlan,
    JourneyPlanCreate,
    JourneyPlanUpdate,
    ChecklistItem,
    ReferralRelay,
    ReferralCreate
)

router = APIRouter()

DEFAULT_CHECKLIST = [
    "Call the facility telephone to reconfirm service availability before departing.",
    "Verify operating hours and doctor/technician presence for today.",
    "Ask if any specific preparation is required (e.g. 8-hour fasting for blood tests / full bladder for ultrasound).",
    "Carry identity card, previous test reports, and any doctor prescription.",
    "Arrange transportation and plan backup options."
]

@router.get("/journeys", response_model=List[JourneyPlan])
def list_journeys(user: AuthUser = Depends(get_current_user)):
    """Returns saved journey plans for the authenticated user."""
    return store.get_user_journeys(user.sub)

@router.post("/journeys", response_model=JourneyPlan, status_code=status.HTTP_201_CREATED)
def create_journey(req: JourneyPlanCreate, user: AuthUser = Depends(get_current_user)):
    """Creates a pre-travel preparation checklist and journey plan."""
    now = datetime.now(timezone.utc)
    plan_id = f"PLN-{int(now.timestamp())}-{uuid.uuid4().hex[:4].upper()}"

    items = []
    if req.customItems:
        for idx, text in enumerate(req.customItems):
            items.append(ChecklistItem(id=f"chk-{idx+1}", text=text, completed=False))
    else:
        for idx, text in enumerate(DEFAULT_CHECKLIST):
            items.append(ChecklistItem(id=f"chk-{idx+1}", text=text, completed=False))

    plan = JourneyPlan(
        planId=plan_id,
        userSub=user.sub,
        serviceId=req.serviceId,
        facilityId=req.facilityId,
        checklist=items,
        status="Draft",
        notes=req.notes,
        createdAt=now.isoformat(),
        updatedAt=now.isoformat(),
        isDemoData=True
    )
    store.add_journey(plan)
    return plan

@router.get("/journeys/{planId}", response_model=JourneyPlan)
def get_journey_plan(planId: str, user: AuthUser = Depends(get_current_user)):
    plan = store.get_journey(planId)
    if not plan or plan.userSub != user.sub:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Journey plan not found.")
    return plan

@router.patch("/journeys/{planId}", response_model=JourneyPlan)
def update_journey_plan(
    planId: str,
    req: JourneyPlanUpdate,
    user: AuthUser = Depends(get_current_user)
):
    plan = store.get_journey(planId)
    if not plan or plan.userSub != user.sub:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Journey plan not found.")

    now = datetime.now(timezone.utc)
    if req.status:
        plan.status = req.status
    if req.notes is not None:
        plan.notes = req.notes
    if req.checklist is not None:
        plan.checklist = req.checklist
    plan.updatedAt = now.isoformat()

    return plan

# Referral Relay Endpoints
@router.post("/referrals", response_model=ReferralRelay, status_code=status.HTTP_201_CREATED)
def create_referral(req: ReferralCreate, user: AuthUser = Depends(get_current_user)):
    """Creates a synthetic demo referral relay without storing real health records."""
    now = datetime.now(timezone.utc)
    ref_id = f"REF-{int(now.timestamp())}-{uuid.uuid4().hex[:4].upper()}"

    referral = ReferralRelay(
        referralId=ref_id,
        createdBySub=user.sub,
        fromFacilityId=req.fromFacilityId,
        toFacilityId=req.toFacilityId,
        serviceCategory=req.serviceCategory,
        syntheticPatientAlias=req.syntheticPatientAlias,
        note=req.note,
        status="Created",
        createdAt=now.isoformat(),
        updatedAt=now.isoformat()
    )
    store.add_referral(referral)
    return referral

@router.get("/referrals", response_model=List[ReferralRelay])
def list_referrals(user: AuthUser = Depends(get_current_user)):
    return store.list_referrals(user_sub=user.sub)

@router.patch("/referrals/{referralId}/status", response_model=ReferralRelay)
def update_referral_status(referralId: str, new_status: str, user: AuthUser = Depends(get_current_user)):
    referral = store.get_referral(referralId)
    if not referral:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Referral not found.")
    referral.status = new_status
    referral.updatedAt = datetime.now(timezone.utc).isoformat()
    return referral
