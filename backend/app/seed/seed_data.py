from datetime import datetime, timezone, timedelta
from app.models.schemas import (
    Facility,
    ServiceItem,
    AvailabilityReport,
    AvailabilityStatus,
    SourceType,
    ConfirmationStatus,
    QuantityBand
)
from app.repositories.store import store

def seed_database():
    """Populates store with synthetic Indian healthcare facilities, services and reports."""
    now = datetime.now(timezone.utc)

    # 1. Healthcare Services Catalog
    services = [
        ServiceItem(
            serviceId="SRV-ULTRASOUND",
            name="Ultrasound (Abdomen / Pelvis)",
            category="Diagnostics",
            keywords=["ultrasound", "sonography", "usg", "radiology", "scan"],
            unit="scan",
            languageLabels={"hi": "अल्ट्रासाउंड (सोनोग्राफी)", "en": "Ultrasound (Abdomen / Pelvis)"}
        ),
        ServiceItem(
            serviceId="SRV-CBC",
            name="CBC Blood Test (Complete Blood Count)",
            category="Diagnostics",
            keywords=["cbc", "blood test", "hemogram", "pathology", "platelet count", "hemoglobin"],
            unit="sample",
            languageLabels={"hi": "सीबीसी रक्त जांच (पूर्ण रक्त गणना)", "en": "CBC Blood Test"}
        ),
        ServiceItem(
            serviceId="SRV-MRI",
            name="MRI Scan (Brain / Spine)",
            category="Diagnostics",
            keywords=["mri", "magnetic resonance imaging", "brain scan", "radiology"],
            unit="scan",
            languageLabels={"hi": "एमआरआई स्कैन", "en": "MRI Scan"}
        ),
        ServiceItem(
            serviceId="SRV-XRAY",
            name="Digital Chest X-Ray",
            category="Diagnostics",
            keywords=["xray", "x-ray", "chest xray", "radiography"],
            unit="film",
            languageLabels={"hi": "डिजिटल छाती का एक्स-रे", "en": "Digital Chest X-Ray"}
        ),
        ServiceItem(
            serviceId="SRV-CARDIOLOGY",
            name="Cardiologist Consultation",
            category="Specialists",
            keywords=["cardiologist", "heart doctor", "ecg", "cardiology", "chest pain"],
            unit="consultation",
            languageLabels={"hi": "हृदय रोग विशेषज्ञ परामर्श", "en": "Cardiologist Consultation"}
        ),
        ServiceItem(
            serviceId="SRV-PEDIATRICS",
            name="Pediatrician Consultation",
            category="Specialists",
            keywords=["pediatrician", "child doctor", "child specialist", "baby doctor"],
            unit="consultation",
            languageLabels={"hi": "बाल रोग विशेषज्ञ (शिशु चिकित्सक)", "en": "Pediatrician Consultation"}
        ),
        ServiceItem(
            serviceId="SRV-DIALYSIS",
            name="Hemodialysis Unit",
            category="Specialists",
            keywords=["dialysis", "kidney", "nephrology", "renal"],
            unit="session",
            languageLabels={"hi": "हेमोडायलिसिस यूनिट", "en": "Hemodialysis Unit"}
        ),
        ServiceItem(
            serviceId="SRV-ICU-BED",
            name="ICU Bed with Ventilator",
            category="General Care",
            keywords=["icu", "ventilator", "intensive care", "critical care", "bed"],
            unit="bed",
            languageLabels={"hi": "आईसीयू बेड (वेंटिलेटर सहित)", "en": "ICU Bed with Ventilator"}
        ),
        ServiceItem(
            serviceId="SRV-PARACETAMOL",
            name="Paracetamol 500mg Tablets",
            category="Medicines",
            keywords=["paracetamol", "fever medicine", "crocin", "calpol", "painkiller"],
            unit="strip",
            languageLabels={"hi": "पैरासिटामोल 500 मिलीग्राम गोलियां", "en": "Paracetamol 500mg Tablets"}
        ),
        ServiceItem(
            serviceId="SRV-INSULIN",
            name="Insulin Glargine Pen / Cartridge",
            category="Medicines",
            keywords=["insulin", "diabetes", "lantus", "sugar injection"],
            unit="vial",
            languageLabels={"hi": "इंसुलिन ग्लार्गिन", "en": "Insulin Glargine"}
        ),
        ServiceItem(
            serviceId="SRV-AMOXICILLIN",
            name="Amoxicillin 500mg Capsules",
            category="Medicines",
            keywords=["amoxicillin", "antibiotic", "infection", "capsules"],
            unit="strip",
            languageLabels={"hi": "एमोक्सिसिलिन 500 मिलीग्राम", "en": "Amoxicillin 500mg"}
        ),
        ServiceItem(
            serviceId="SRV-OPD-GENERAL",
            name="General Physician OPD",
            category="General Care",
            keywords=["opd", "general physician", "doctor", "consultation", "mbbs"],
            unit="consultation",
            languageLabels={"hi": "सामान्य चिकित्सक ओपीडी", "en": "General Physician OPD"}
        )
    ]
    for s in services:
        store.add_service(s)

    # 2. Synthetic Fictional Healthcare Facilities (across 5 States)
    facilities = [
        # Uttar Pradesh - Lucknow
        Facility(
            facilityId="FAC-001",
            name="Awadh District Diagnostic Hub (Simulated)",
            type="Diagnostic Centre",
            state="Uttar Pradesh",
            city="Lucknow",
            addressLabel="Sector 4, Gomti Nagar, Lucknow, UP",
            phone="0522-5550101 (Demo)",
            latitude=26.8525,
            longitude=80.9995,
            providerUserSub="sub-provider-001",
            createdAt=now.isoformat(),
            updatedAt=now.isoformat()
        ),
        Facility(
            facilityId="FAC-002",
            name="Hazratganj Community Health Centre (Simulated)",
            type="Community Health Centre",
            state="Uttar Pradesh",
            city="Lucknow",
            addressLabel="Mahatma Gandhi Marg, Hazratganj, Lucknow, UP",
            phone="0522-5550102 (Demo)",
            latitude=26.8467,
            longitude=80.9461,
            providerUserSub=None,
            createdAt=now.isoformat(),
            updatedAt=now.isoformat()
        ),
        Facility(
            facilityId="FAC-003",
            name="Charbagh Metro Diagnostic Lab (Simulated)",
            type="Diagnostic Centre",
            state="Uttar Pradesh",
            city="Lucknow",
            addressLabel="Station Road, Charbagh, Lucknow, UP",
            phone="0522-5550103 (Demo)",
            latitude=26.8315,
            longitude=80.9198,
            providerUserSub=None,
            createdAt=now.isoformat(),
            updatedAt=now.isoformat()
        ),
        # Delhi NCR - New Delhi
        Facility(
            facilityId="FAC-004",
            name="Indraprastha Civil Hospital (Simulated)",
            type="District Hospital",
            state="Delhi",
            city="New Delhi",
            addressLabel="Ring Road, Lajpat Nagar IV, New Delhi",
            phone="011-5550201 (Demo)",
            latitude=28.5672,
            longitude=77.2433,
            providerUserSub="sub-provider-002",
            createdAt=now.isoformat(),
            updatedAt=now.isoformat()
        ),
        Facility(
            facilityId="FAC-005",
            name="Yamuna Valley Polyclinic (Simulated)",
            type="Primary Health Centre",
            state="Delhi",
            city="New Delhi",
            addressLabel="Vikas Marg, Laxmi Nagar, New Delhi",
            phone="011-5550202 (Demo)",
            latitude=28.6315,
            longitude=77.2773,
            providerUserSub=None,
            createdAt=now.isoformat(),
            updatedAt=now.isoformat()
        ),
        # Maharashtra - Pune & Mumbai
        Facility(
            facilityId="FAC-006",
            name="Shivaji Nagar Memorial Hospital (Simulated)",
            type="District Hospital",
            state="Maharashtra",
            city="Pune",
            addressLabel="FC Road, Shivaji Nagar, Pune, MH",
            phone="020-5550301 (Demo)",
            latitude=18.5308,
            longitude=73.8475,
            providerUserSub=None,
            createdAt=now.isoformat(),
            updatedAt=now.isoformat()
        ),
        Facility(
            facilityId="FAC-007",
            name="Deccan Advanced Imaging Centre (Simulated)",
            type="Diagnostic Centre",
            state="Maharashtra",
            city="Pune",
            addressLabel="Karve Road, Deccan Gymkhana, Pune, MH",
            phone="020-5550302 (Demo)",
            latitude=18.5146,
            longitude=73.8398,
            providerUserSub=None,
            createdAt=now.isoformat(),
            updatedAt=now.isoformat()
        ),
        Facility(
            facilityId="FAC-008",
            name="Sahyadri Care Sub-district Hospital (Simulated)",
            type="Community Health Centre",
            state="Maharashtra",
            city="Mumbai",
            addressLabel="Western Express Highway, Andheri East, Mumbai, MH",
            phone="022-5550303 (Demo)",
            latitude=19.1136,
            longitude=72.8697,
            providerUserSub=None,
            createdAt=now.isoformat(),
            updatedAt=now.isoformat()
        ),
        # Karnataka - Bengaluru
        Facility(
            facilityId="FAC-009",
            name="Cauvery District General Hospital (Simulated)",
            type="District Hospital",
            state="Karnataka",
            city="Bengaluru",
            addressLabel="100 Feet Road, Indiranagar, Bengaluru, KA",
            phone="080-5550401 (Demo)",
            latitude=12.9784,
            longitude=77.6408,
            providerUserSub=None,
            createdAt=now.isoformat(),
            updatedAt=now.isoformat()
        ),
        Facility(
            facilityId="FAC-010",
            name="Whitefield Community Diagnostic Hub (Simulated)",
            type="Diagnostic Centre",
            state="Karnataka",
            city="Bengaluru",
            addressLabel="ITPL Main Road, Whitefield, Bengaluru, KA",
            phone="080-5550402 (Demo)",
            latitude=12.9698,
            longitude=77.7499,
            providerUserSub=None,
            createdAt=now.isoformat(),
            updatedAt=now.isoformat()
        ),
        # Rajasthan - Jaipur
        Facility(
            facilityId="FAC-011",
            name="Pink City Apex Care Centre (Simulated)",
            type="District Hospital",
            state="Rajasthan",
            city="Jaipur",
            addressLabel="MI Road, Ashok Nagar, Jaipur, RJ",
            phone="0141-5550501 (Demo)",
            latitude=26.9124,
            longitude=75.7873,
            providerUserSub=None,
            createdAt=now.isoformat(),
            updatedAt=now.isoformat()
        ),
        Facility(
            facilityId="FAC-012",
            name="Aravalli Rural Wellness Centre (Simulated)",
            type="Primary Health Centre",
            state="Rajasthan",
            city="Jaipur",
            addressLabel="Amer Road, Jaipur Rural, RJ",
            phone="0141-5550502 (Demo)",
            latitude=26.9855,
            longitude=75.8507,
            providerUserSub=None,
            createdAt=now.isoformat(),
            updatedAt=now.isoformat()
        ),
        # Bihar - Patna
        Facility(
            facilityId="FAC-013",
            name="Magadh Medical Diagnostics (Simulated)",
            type="Diagnostic Centre",
            state="Bihar",
            city="Patna",
            addressLabel="Boring Road, Patna, BR",
            phone="0612-5550601 (Demo)",
            latitude=25.6135,
            longitude=85.1225,
            providerUserSub=None,
            createdAt=now.isoformat(),
            updatedAt=now.isoformat()
        ),
        Facility(
            facilityId="FAC-014",
            name="Pataliputra Sub-Divisional Hospital (Simulated)",
            type="Community Health Centre",
            state="Bihar",
            city="Patna",
            addressLabel="Bailey Road, Danapur, Patna, BR",
            phone="0612-5550602 (Demo)",
            latitude=25.5941,
            longitude=85.0456,
            providerUserSub=None,
            createdAt=now.isoformat(),
            updatedAt=now.isoformat()
        )
    ]
    for f in facilities:
        store.add_facility(f)

    # 3. Deliberately Varied Availability Reports to Demonstrate Scoring Bands & Overrides
    
    # Case 1: Fresh Provider Confirmed Available (Strong Evidence -> Score ~90-95)
    # Lucknow FAC-001 for Ultrasound
    store.add_report(AvailabilityReport(
        reportId="REP-SEED-001",
        facilityId="FAC-001",
        serviceId="SRV-ULTRASOUND",
        status=AvailabilityStatus.AVAILABLE,
        sourceType=SourceType.PROVIDER_UPDATE,
        confirmationStatus=ConfirmationStatus.PROVIDER_CONFIRMED,
        reportedBySub="sub-provider-001",
        reportedAt=(now - timedelta(hours=2)).isoformat(),
        validUntil=(now + timedelta(hours=10)).isoformat(),
        quantityBand=QuantityBand.HIGH,
        note="Radiologist Dr. Sharma on duty today 10am-6pm. 4 slots open.",
        isDemoData=True,
        reviewStatus="REVIEWED"
    ))

    # Case 2: Recently Reported Available (Facility Staff Update -> Score ~70-78)
    # Lucknow FAC-002 for Ultrasound
    store.add_report(AvailabilityReport(
        reportId="REP-SEED-002",
        facilityId="FAC-002",
        serviceId="SRV-ULTRASOUND",
        status=AvailabilityStatus.AVAILABLE,
        sourceType=SourceType.STAFF_UPDATE,
        confirmationStatus=ConfirmationStatus.FACILITY_REPORTED,
        reportedBySub=None,
        reportedAt=(now - timedelta(hours=14)).isoformat(),
        validUntil=(now + timedelta(hours=4)).isoformat(),
        quantityBand=QuantityBand.MEDIUM,
        note="Ultrasound operational in morning shift.",
        isDemoData=True,
        reviewStatus="REVIEWED"
    ))

    # Case 3: Stale Available (>72h old / validUntil expired -> Score capped at 20)
    # Lucknow FAC-003 for Ultrasound
    store.add_report(AvailabilityReport(
        reportId="REP-SEED-003",
        facilityId="FAC-003",
        serviceId="SRV-ULTRASOUND",
        status=AvailabilityStatus.AVAILABLE,
        sourceType=SourceType.DEMO_SEED,
        confirmationStatus=ConfirmationStatus.FACILITY_REPORTED,
        reportedBySub=None,
        reportedAt=(now - timedelta(days=5)).isoformat(),
        validUntil=(now - timedelta(days=2)).isoformat(),  # EXPIRED
        quantityBand=QuantityBand.LOW,
        note="Report expired 2 days ago. Sonologist attendance unconfirmed.",
        isDemoData=True,
        reviewStatus="FLAGGED"
    ))

    # Case 4: Explicitly UNAVAILABLE (Machine broken)
    # Delhi FAC-004 for Ultrasound
    store.add_report(AvailabilityReport(
        reportId="REP-SEED-004",
        facilityId="FAC-004",
        serviceId="SRV-ULTRASOUND",
        status=AvailabilityStatus.UNAVAILABLE,
        sourceType=SourceType.PROVIDER_UPDATE,
        confirmationStatus=ConfirmationStatus.PROVIDER_CONFIRMED,
        reportedBySub="sub-provider-002",
        reportedAt=(now - timedelta(hours=3)).isoformat(),
        validUntil=(now + timedelta(hours=24)).isoformat(),
        quantityBand=QuantityBand.NOT_APPLICABLE,
        note="Ultrasound probe under calibration repair until tomorrow morning.",
        isDemoData=True,
        reviewStatus="REVIEWED"
    ))

    # Case 5: Conflicting Reports (Score capped at 40)
    # Delhi FAC-005 for Ultrasound
    store.add_report(AvailabilityReport(
        reportId="REP-SEED-005",
        facilityId="FAC-005",
        serviceId="SRV-ULTRASOUND",
        status=AvailabilityStatus.CONFLICTING,
        sourceType=SourceType.USER_SUBMITTED,
        confirmationStatus=ConfirmationStatus.USER_SUBMITTED,
        reportedBySub=None,
        reportedAt=(now - timedelta(hours=8)).isoformat(),
        validUntil=(now + timedelta(hours=6)).isoformat(),
        quantityBand=QuantityBand.LOW,
        note="Patient reported clinic closed early while morning roster showed open.",
        isDemoData=True,
        reviewStatus="FLAGGED"
    ))

    # Case 6: Strong Provider Confirmed for Blood Test (CBC) across facilities
    store.add_report(AvailabilityReport(
        reportId="REP-SEED-006",
        facilityId="FAC-001",
        serviceId="SRV-CBC",
        status=AvailabilityStatus.AVAILABLE,
        sourceType=SourceType.PROVIDER_UPDATE,
        confirmationStatus=ConfirmationStatus.PROVIDER_CONFIRMED,
        reportedBySub="sub-provider-001",
        reportedAt=(now - timedelta(hours=1)).isoformat(),
        validUntil=(now + timedelta(hours=12)).isoformat(),
        quantityBand=QuantityBand.HIGH,
        note="Pathology lab open 24/7. Reagents fully stocked.",
        isDemoData=True,
        reviewStatus="REVIEWED"
    ))

    store.add_report(AvailabilityReport(
        reportId="REP-SEED-007",
        facilityId="FAC-004",
        serviceId="SRV-CBC",
        status=AvailabilityStatus.AVAILABLE,
        sourceType=SourceType.PROVIDER_UPDATE,
        confirmationStatus=ConfirmationStatus.PROVIDER_CONFIRMED,
        reportedBySub="sub-provider-002",
        reportedAt=(now - timedelta(hours=4)).isoformat(),
        validUntil=(now + timedelta(hours=20)).isoformat(),
        quantityBand=QuantityBand.HIGH,
        note="Automated hematology analyzer running normally.",
        isDemoData=True,
        reviewStatus="REVIEWED"
    ))

    # Case 7: ICU Beds with Ventilators
    store.add_report(AvailabilityReport(
        reportId="REP-SEED-008",
        facilityId="FAC-004",
        serviceId="SRV-ICU-BED",
        status=AvailabilityStatus.LIMITED,
        sourceType=SourceType.PROVIDER_UPDATE,
        confirmationStatus=ConfirmationStatus.PROVIDER_CONFIRMED,
        reportedBySub="sub-provider-002",
        reportedAt=(now - timedelta(hours=1)).isoformat(),
        validUntil=(now + timedelta(hours=6)).isoformat(),
        quantityBand=QuantityBand.LOW,
        note="2 ventilator beds currently vacant. Critical cases only.",
        isDemoData=True,
        reviewStatus="REVIEWED"
    ))

    # Case 8: Cardiologist Consultation in Pune
    store.add_report(AvailabilityReport(
        reportId="REP-SEED-009",
        facilityId="FAC-006",
        serviceId="SRV-CARDIOLOGY",
        status=AvailabilityStatus.AVAILABLE,
        sourceType=SourceType.STAFF_UPDATE,
        confirmationStatus=ConfirmationStatus.FACILITY_REPORTED,
        reportedBySub=None,
        reportedAt=(now - timedelta(hours=5)).isoformat(),
        validUntil=(now + timedelta(hours=5)).isoformat(),
        quantityBand=QuantityBand.MEDIUM,
        note="Cardiologist Dr. Kulkarni OPD 2pm to 7pm.",
        isDemoData=True,
        reviewStatus="REVIEWED"
    ))

    # Case 9: Medicine Stock (Insulin & Paracetamol)
    store.add_report(AvailabilityReport(
        reportId="REP-SEED-010",
        facilityId="FAC-001",
        serviceId="SRV-PARACETAMOL",
        status=AvailabilityStatus.AVAILABLE,
        sourceType=SourceType.PROVIDER_UPDATE,
        confirmationStatus=ConfirmationStatus.PROVIDER_CONFIRMED,
        reportedBySub="sub-provider-001",
        reportedAt=(now - timedelta(hours=2)).isoformat(),
        validUntil=(now + timedelta(days=2)).isoformat(),
        quantityBand=QuantityBand.HIGH,
        note="Government pharmacy counter 1 well stocked.",
        isDemoData=True,
        reviewStatus="REVIEWED"
    ))

    store.add_report(AvailabilityReport(
        reportId="REP-SEED-011",
        facilityId="FAC-002",
        serviceId="SRV-INSULIN",
        status=AvailabilityStatus.UNAVAILABLE,
        sourceType=SourceType.STAFF_UPDATE,
        confirmationStatus=ConfirmationStatus.FACILITY_REPORTED,
        reportedBySub=None,
        reportedAt=(now - timedelta(hours=7)).isoformat(),
        validUntil=(now + timedelta(hours=12)).isoformat(),
        quantityBand=QuantityBand.NOT_APPLICABLE,
        note="Cold-chain storage failure; fresh stock expected tomorrow.",
        isDemoData=True,
        reviewStatus="REVIEWED"
    ))
