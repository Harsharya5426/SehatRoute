from fastapi.testclient import TestClient
from app.main import app
from app.seed.seed_data import seed_database
from app.repositories.store import store

client = TestClient(app)

def setup_module():
    seed_database()

def test_health_endpoint():
    res = client.get("/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "ok"
    assert data["dataMode"] == "SIMULATED"

def test_list_services():
    res = client.get("/api/v1/services")
    assert res.status_code == 200
    services = res.json()
    assert len(services) >= 10
    ids = [s["serviceId"] for s in services]
    assert "SRV-ULTRASOUND" in ids
    assert "SRV-CBC" in ids

def test_search_ultrasound_lucknow():
    res = client.get("/api/v1/search?serviceId=SRV-ULTRASOUND&state=Uttar%20Pradesh&city=Lucknow")
    assert res.status_code == 200
    data = res.json()
    assert data["dataMode"] == "SIMULATED"
    assert data["totalResults"] >= 2
    top = data["results"][0]
    # FAC-001 has fresh provider confirmed report and should rank highest
    assert top["facilityId"] == "FAC-001"
    assert top["confidenceScore"] >= 80
    assert top["confidenceBand"] == "STRONG_EVIDENCE"

def test_explain_search_results():
    payload = {
        "serviceId": "SRV-ULTRASOUND",
        "resultIds": ["FAC-001", "FAC-002"],
        "language": "en"
    }
    res = client.post("/api/v1/search/explain", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "summary" in data
    assert "recommendations" in data
    assert "disclaimer" in data
    assert len(data["recommendations"]) >= 1

def test_provider_flow_and_patient_search_reflection():
    # 1. Update FAC-001 ultrasound report to LIMITED
    headers = {"X-Demo-Role": "provider", "X-Demo-User": "provider-001"}
    update_payload = {
        "serviceId": "SRV-ULTRASOUND",
        "status": "LIMITED",
        "confirmationStatus": "PROVIDER_CONFIRMED",
        "quantityBand": "LOW",
        "note": "Ultrasound technician available for emergency scans only."
    }
    res = client.post("/api/v1/provider/reports", json=update_payload, headers=headers)
    assert res.status_code == 201
    created_rep = res.json()
    assert created_rep["status"] == "LIMITED"

    # 2. Check that patient search now reflects LIMITED status
    search_res = client.get("/api/v1/search?serviceId=SRV-ULTRASOUND&state=Uttar%20Pradesh&city=Lucknow")
    assert search_res.status_code == 200
    results = search_res.json()["results"]
    fac_001 = next(r for r in results if r["facilityId"] == "FAC-001")
    assert fac_001["status"] == "LIMITED"
    assert "emergency scans only" in fac_001["note"]

def test_role_authorization_admin():
    # Patient role should be blocked from admin endpoint
    patient_headers = {"X-Demo-Role": "patient"}
    res_forbidden = client.get("/api/v1/admin/overview", headers=patient_headers)
    assert res_forbidden.status_code == 403

    # Admin role should succeed
    admin_headers = {"X-Demo-Role": "admin"}
    res_ok = client.get("/api/v1/admin/overview", headers=admin_headers)
    assert res_ok.status_code == 200
    data = res_ok.json()
    assert data["totalFacilities"] >= 10
    assert data["totalServices"] >= 10

def test_journey_planner_flow():
    headers = {"X-Demo-Role": "patient", "X-Demo-User": "patient-001"}
    payload = {
        "serviceId": "SRV-ULTRASOUND",
        "facilityId": "FAC-001",
        "notes": "Appointment planned for morning."
    }
    res = client.post("/api/v1/journeys", json=payload, headers=headers)
    assert res.status_code == 201
    plan = res.json()
    assert plan["planId"].startswith("PLN-")
    assert len(plan["checklist"]) >= 4

    # List journeys
    list_res = client.get("/api/v1/journeys", headers=headers)
    assert list_res.status_code == 200
    assert len(list_res.json()) >= 1
