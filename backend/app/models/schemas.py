from enum import Enum
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class AvailabilityStatus(str, Enum):
    AVAILABLE = "AVAILABLE"
    LIMITED = "LIMITED"
    UNAVAILABLE = "UNAVAILABLE"
    UNKNOWN = "UNKNOWN"
    CONFLICTING = "CONFLICTING"

class SourceType(str, Enum):
    PROVIDER_UPDATE = "PROVIDER_UPDATE"
    STAFF_UPDATE = "STAFF_UPDATE"
    PARTNER_FEED = "PARTNER_FEED"
    DEMO_SEED = "DEMO_SEED"
    USER_SUBMITTED = "USER_SUBMITTED"
    UNKNOWN = "UNKNOWN"

class ConfirmationStatus(str, Enum):
    PROVIDER_CONFIRMED = "PROVIDER_CONFIRMED"
    FACILITY_REPORTED = "FACILITY_REPORTED"
    USER_SUBMITTED = "USER_SUBMITTED"
    UNKNOWN = "UNKNOWN"

class ConfidenceBand(str, Enum):
    STRONG_EVIDENCE = "STRONG_EVIDENCE"
    MODERATE_EVIDENCE = "MODERATE_EVIDENCE"
    LIMITED_EVIDENCE = "LIMITED_EVIDENCE"
    WEAK_EVIDENCE = "WEAK_EVIDENCE"
    UNKNOWN = "UNKNOWN"

class QuantityBand(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    NOT_APPLICABLE = "NOT_APPLICABLE"

class UserRole(str, Enum):
    PATIENT = "patient"
    PROVIDER = "provider"
    ADMIN = "admin"

# Core Entities
class Facility(BaseModel):
    facilityId: str
    name: str
    type: str  # e.g., "District Hospital", "Community Health Centre", "Diagnostic Centre", "Primary Health Centre"
    state: str
    city: str
    addressLabel: str
    phone: Optional[str] = "000-000-0000 (Demo)"
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    providerUserSub: Optional[str] = None
    isActive: bool = True
    dataMode: str = "SIMULATED"
    createdAt: str
    updatedAt: str

class ServiceItem(BaseModel):
    serviceId: str
    name: str
    category: str  # "Diagnostics", "Specialists", "Medicines", "General Care"
    keywords: List[str] = []
    unit: Optional[str] = None
    isActive: bool = True
    languageLabels: Dict[str, str] = {}

class AvailabilityReport(BaseModel):
    reportId: str
    facilityId: str
    serviceId: str
    status: AvailabilityStatus
    sourceType: SourceType
    confirmationStatus: ConfirmationStatus
    reportedBySub: Optional[str] = None
    reportedAt: str
    validUntil: Optional[str] = None
    quantityBand: QuantityBand = QuantityBand.NOT_APPLICABLE
    note: Optional[str] = None
    isDemoData: bool = True
    reviewStatus: str = "PENDING"  # "PENDING", "REVIEWED", "FLAGGED"

class ChecklistItem(BaseModel):
    id: str
    text: str
    completed: bool = False

class JourneyPlan(BaseModel):
    planId: str
    userSub: str
    serviceId: str
    facilityId: str
    checklist: List[ChecklistItem] = []
    status: str = "Draft"  # "Draft", "Ready to confirm", "Completed"
    notes: Optional[str] = None
    createdAt: str
    updatedAt: str
    isDemoData: bool = True

class ReferralRelay(BaseModel):
    referralId: str
    createdBySub: str
    fromFacilityId: str
    toFacilityId: str
    serviceCategory: str
    syntheticPatientAlias: str
    note: Optional[str] = None
    status: str = "Created"  # "Created", "Sent", "Received", "Closed"
    s3ObjectKey: Optional[str] = None
    createdAt: str
    updatedAt: str

class SearchEvent(BaseModel):
    eventId: str
    eventDate: str
    serviceId: Optional[str] = None
    keyword: Optional[str] = None
    state: Optional[str] = None
    city: Optional[str] = None
    resultCount: int = 0
    noSuitableResult: bool = False
    createdAt: str
    isDemoData: bool = True

# API Request/Response Schemas
class EvidenceBreakdown(BaseModel):
    freshnessScore: int
    sourceTrustScore: int
    confirmationScore: int
    completenessScore: int
    ageHours: float
    isExpired: bool
    isConflicting: bool

class SearchResultItem(BaseModel):
    facilityId: str
    facilityName: str
    facilityType: str
    addressLabel: str
    phone: str
    state: str
    city: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    serviceId: str
    serviceName: str
    serviceCategory: str
    status: AvailabilityStatus
    statusLabel: str
    confidenceScore: int
    confidenceBand: ConfidenceBand
    confidenceBandLabel: str
    sourceType: SourceType
    sourceTypeLabel: str
    confirmationStatus: ConfirmationStatus
    confirmationLabel: str
    reportedAt: str
    validUntil: Optional[str] = None
    distanceKm: Optional[float] = None
    quantityBand: QuantityBand = QuantityBand.NOT_APPLICABLE
    note: Optional[str] = None
    disclaimer: str = "Simulated demo availability; call before travelling."
    evidenceBreakdown: Optional[EvidenceBreakdown] = None
    rankScore: float

class SearchResponse(BaseModel):
    query: str
    dataMode: str = "SIMULATED"
    totalResults: int
    results: List[SearchResultItem]

class RecommendationItem(BaseModel):
    facilityId: str
    facilityName: Optional[str] = None
    reason: str
    caveat: str

class ExplainRequest(BaseModel):
    serviceId: str
    resultIds: List[str]
    language: str = "en"
    userLocation: Optional[Dict[str, float]] = None

class ExplainResponse(BaseModel):
    summary: str
    recommendations: List[RecommendationItem]
    disclaimer: str

class ProviderReportCreate(BaseModel):
    serviceId: str
    status: AvailabilityStatus
    confirmationStatus: ConfirmationStatus = ConfirmationStatus.PROVIDER_CONFIRMED
    validUntil: Optional[str] = None
    quantityBand: QuantityBand = QuantityBand.NOT_APPLICABLE
    note: Optional[str] = None

class JourneyPlanCreate(BaseModel):
    serviceId: str
    facilityId: str
    notes: Optional[str] = None
    customItems: Optional[List[str]] = None

class JourneyPlanUpdate(BaseModel):
    status: Optional[str] = None
    notes: Optional[str] = None
    checklist: Optional[List[ChecklistItem]] = None

class ReferralCreate(BaseModel):
    fromFacilityId: str
    toFacilityId: str
    serviceCategory: str
    syntheticPatientAlias: str
    note: Optional[str] = None

class AdminOverviewResponse(BaseModel):
    totalFacilities: int
    totalServices: int
    totalReports: int
    freshReports: int
    staleReports: int
    unverifiedReports: int
    recentUpdates: List[Dict[str, Any]]
    serviceGaps: List[Dict[str, Any]]
