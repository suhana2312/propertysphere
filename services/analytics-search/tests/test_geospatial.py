from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

SAMPLE_LISTINGS = [
    {
        "listing_id": "l1",
        "property_id": "p1",
        "property_name": "Emerald Heights",
        "property_type": "apartment",
        "city": "Bengaluru",
        "locality": "Indiranagar",
        "latitude": 12.978369,
        "longitude": 77.640836,
        "bedrooms": 3,
        "bathrooms": 2.5,
        "area_sqft": 1650,
        "furnishing_status": "fully_furnished",
        "asking_rent": "62000.00",
        "amenities": ["Gym", "EV Charging"],
        "available_from": "2026-12-20",
        "is_available": True,
    },
    {
        "listing_id": "l2",
        "property_id": "p2",
        "property_name": "Bandra Bayfront",
        "property_type": "apartment",
        "city": "Mumbai",
        "locality": "Bandra West",
        "latitude": 19.060692,
        "longitude": 72.823532,
        "bedrooms": 2,
        "bathrooms": 2.0,
        "area_sqft": 1180,
        "furnishing_status": "fully_furnished",
        "asking_rent": "115000.00",
        "amenities": ["Sea View", "Gym"],
        "available_from": "2026-12-20",
        "is_available": True,
    },
]


def test_geospatial_radius_search_bengaluru():
    res = client.post(
        "/search/geospatial",
        json={
            "listings": SAMPLE_LISTINGS,
            "latitude": 12.971599,
            "longitude": 77.594563,
            "radius_km": 15,
            "required_amenities": ["EV Charging"],
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["total"] == 1
    assert data["results"][0]["listing_id"] == "l1"
    assert data["results"][0]["distance_km"] < 10.0
    assert data["area_analytics"]["average_rent"] == "62000.00"


def test_geospatial_invalid_rent_range():
    res = client.post(
        "/search/geospatial",
        json={"listings": SAMPLE_LISTINGS, "min_rent": 80000, "max_rent": 40000},
    )
    assert res.status_code == 422


def test_geospatial_invalid_coordinates():
    res = client.post(
        "/search/geospatial",
        json={"listings": SAMPLE_LISTINGS, "latitude": 120.0, "longitude": 77.0},
    )
    assert res.status_code == 422
