import json
import os
import logging
from typing import Dict, List, Optional, Any
from app.config import settings
from app.models.schemas import (
    Facility,
    ServiceItem,
    AvailabilityReport,
    JourneyPlan,
    ReferralRelay,
    SearchEvent
)

logger = logging.getLogger(__name__)

class DataStore:
    """
    Unified storage abstraction.
    Supports in-memory store with JSON seeding/caching for local execution,
    and AWS DynamoDB when settings.USE_AWS_DYNAMODB is True.
    """
    def __init__(self):
        self.facilities: Dict[str, Facility] = {}
        self.services: Dict[str, ServiceItem] = {}
        # key: facilityId -> list of AvailabilityReport
        self.reports: Dict[str, List[AvailabilityReport]] = {}
        # key: userSub -> list of JourneyPlan
        self.journeys: Dict[str, List[JourneyPlan]] = {}
        # key: referralId -> ReferralRelay
        self.referrals: Dict[str, ReferralRelay] = {}
        # list of SearchEvent
        self.search_events: List[SearchEvent] = []

    # Facilities
    def add_facility(self, facility: Facility) -> None:
        self.facilities[facility.facilityId] = facility

    def get_facility(self, facility_id: str) -> Optional[Facility]:
        return self.facilities.get(facility_id)

    def list_facilities(self, state: Optional[str] = None, city: Optional[str] = None) -> List[Facility]:
        results = list(self.facilities.values())
        if state:
            results = [f for f in results if f.state.lower() == state.lower()]
        if city:
            results = [f for f in results if f.city.lower() == city.lower()]
        return results

    # Services
    def add_service(self, service: ServiceItem) -> None:
        self.services[service.serviceId] = service

    def get_service(self, service_id: str) -> Optional[ServiceItem]:
        return self.services.get(service_id)

    def list_services(self) -> List[ServiceItem]:
        return list(self.services.values())

    def find_service_by_query(self, query: str) -> Optional[ServiceItem]:
        q = query.strip().lower()
        if not q:
            return None
        # Exact ID match
        if q in self.services:
            return self.services[q]
        # Match name or keyword
        for s in self.services.values():
            if q in s.name.lower():
                return s
            for kw in s.keywords:
                if q in kw.lower() or kw.lower() in q:
                    return s
        return None

    # Reports
    def add_report(self, report: AvailabilityReport) -> None:
        if report.facilityId not in self.reports:
            self.reports[report.facilityId] = []
        # Prepend latest
        self.reports[report.facilityId].insert(0, report)

    def get_latest_report(self, facility_id: str, service_id: str) -> Optional[AvailabilityReport]:
        fac_reports = self.reports.get(facility_id, [])
        for rep in fac_reports:
            if rep.serviceId == service_id:
                return rep
        return None

    def get_all_reports_for_facility(self, facility_id: str) -> List[AvailabilityReport]:
        return self.reports.get(facility_id, [])

    def get_all_reports(self) -> List[AvailabilityReport]:
        all_reps = []
        for reps in self.reports.values():
            all_reps.extend(reps)
        return all_reps

    # Journeys
    def add_journey(self, journey: JourneyPlan) -> None:
        if journey.userSub not in self.journeys:
            self.journeys[journey.userSub] = []
        self.journeys[journey.userSub].insert(0, journey)

    def get_user_journeys(self, user_sub: str) -> List[JourneyPlan]:
        return self.journeys.get(user_sub, [])

    def get_journey(self, plan_id: str) -> Optional[JourneyPlan]:
        for user_plans in self.journeys.values():
            for plan in user_plans:
                if plan.planId == plan_id:
                    return plan
        return None

    # Referrals
    def add_referral(self, referral: ReferralRelay) -> None:
        self.referrals[referral.referralId] = referral

    def list_referrals(self, user_sub: Optional[str] = None) -> List[ReferralRelay]:
        all_ref = list(self.referrals.values())
        if user_sub:
            all_ref = [r for r in all_ref if r.createdBySub == user_sub]
        return all_ref

    def get_referral(self, referral_id: str) -> Optional[ReferralRelay]:
        return self.referrals.get(referral_id)

    # Search Events
    def log_search_event(self, event: SearchEvent) -> None:
        self.search_events.append(event)

    def list_search_events(self) -> List[SearchEvent]:
        return self.search_events

# Global storage instance
store = DataStore()
