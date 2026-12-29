import time
from datetime import date
from decimal import Decimal
from app.geospatial import haversine_km, search_listings_geospatial
from app.models import GeospatialSearchRequest, ListingSearchItem


def test_haversine_known_distance_bengaluru_mumbai():
    # Bengaluru MG Road to Mumbai Bandra (~840 km great-circle)
    d = haversine_km(12.9716, 77.5946, 19.0607, 72.8235)
    assert 835.0 <= d <= 855.0


def test_geospatial_performance_1000_listings():
    listings = [
        ListingSearchItem(
            listing_id=f"l-{i}",
            property_id=f"p-{i}",
            property_name=f"Prop {i}",
            property_type="apartment",
            city="Bengaluru",
            locality="Indiranagar",
            latitude=12.97 + (i % 50) * 0.001,
            longitude=77.64 + (i % 50) * 0.001,
            bedrooms=2,
            bathrooms=2.0,
            area_sqft=1200,
            furnishing_status="semi_furnished",
            asking_rent=Decimal("45000.00"),
            amenities=["Gym"],
            available_from=date(2026, 12, 20),
        )
        for i in range(1000)
    ]
    t0 = time.perf_counter()
    res = search_listings_geospatial(
        GeospatialSearchRequest(
            listings=listings, latitude=12.97, longitude=77.64, radius_km=10.0
        )
    )
    elapsed_ms = (time.perf_counter() - t0) * 1000
    assert res.total == 1000
    assert elapsed_ms < 500.0
