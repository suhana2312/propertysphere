from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_portfolio_analytics_success():
    payload = {
        "reporting_date": "2026-12-27",
        "units": [
            {"unit_id": "u1", "property_id": "p1", "is_eligible": True, "is_occupied": True},
            {"unit_id": "u2", "property_id": "p1", "is_eligible": True, "is_occupied": False},
            {"unit_id": "u3", "property_id": "p1", "is_eligible": False, "is_occupied": False},
        ],
        "leases": [{"property_id": "p1", "monthly_rent": "50000.00", "is_active": True}],
        "properties": [
            {
                "property_id": "p1",
                "estimated_valuation": "10000000.00",
                "annual_operating_expenses": "100000.00",
            }
        ],
        "rent_schedules": [
            {
                "schedule_id": "s1",
                "lease_id": "l1",
                "property_id": "p1",
                "due_date": "2026-12-01",
                "amount_due": "50000.00",
                "amount_paid": "20000.00",
                "status": "overdue",
            },
            {
                "schedule_id": "s2",
                "lease_id": "l1",
                "property_id": "p1",
                "due_date": "2027-01-05",
                "amount_due": "50000.00",
                "amount_paid": "0.00",
                "status": "upcoming",
            },
        ],
        "maintenance_records": [
            {
                "request_id": "m1",
                "property_id": "p1",
                "unit_id": "u1",
                "actual_cost": "1800.00",
                "recorded_month": "2026-12",
            }
        ],
    }
    res = client.post("/analytics/portfolio", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["eligible_units"] == 2
    assert data["occupied_units"] == 1
    assert data["occupancy_rate_pct"] == "50.00"
    assert data["total_arrears"] == "30000.00"
    assert data["overdue_schedule_count"] == 1
    assert data["total_maintenance_cost"] == "1800.00"
    assert data["property_yields"][0]["gross_yield_pct"] == "6.00"
    assert data["property_yields"][0]["net_yield_pct"] == "5.00"


def test_portfolio_zero_eligible_units():
    res = client.post(
        "/analytics/portfolio",
        json={"reporting_date": "2026-12-27", "units": []},
    )
    assert res.status_code == 200
    assert res.json()["occupancy_rate_pct"] == "0.00"


def test_portfolio_invalid_input():
    res = client.post(
        "/analytics/portfolio",
        json={
            "reporting_date": "2026-12-27",
            "leases": [{"property_id": "p1", "monthly_rent": "-100", "is_active": True}],
        },
    )
    assert res.status_code == 422
