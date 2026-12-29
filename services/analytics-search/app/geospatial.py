import math
from decimal import Decimal, ROUND_HALF_UP
from .models import (
    AreaAnalytics,
    GeospatialSearchHit,
    GeospatialSearchRequest,
    GeospatialSearchResponse,
    SortBy,
)

EARTH_RADIUS_KM = 6371.0088


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = (
        math.sin(dphi / 2) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    )
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(EARTH_RADIUS_KM * c, 3)


def search_listings_geospatial(req: GeospatialSearchRequest) -> GeospatialSearchResponse:
    has_geo = req.latitude is not None and req.longitude is not None
    req_amenities = {a.strip().lower() for a in req.required_amenities}
    hits: list[GeospatialSearchHit] = []

    for item in req.listings:
        if not item.is_available:
            continue
        if req.city and item.city.lower() != req.city.strip().lower():
            continue
        if req.locality and req.locality.strip().lower() not in item.locality.lower():
            continue
        if req.property_type and item.property_type != req.property_type:
            continue
        if req.min_rent is not None and item.asking_rent < req.min_rent:
            continue
        if req.max_rent is not None and item.asking_rent > req.max_rent:
            continue
        if req.min_bedrooms is not None and item.bedrooms < req.min_bedrooms:
            continue
        if req.furnishing_status and item.furnishing_status != req.furnishing_status:
            continue
        if req.available_by is not None and item.available_from > req.available_by:
            continue
        if req.min_area_sqft is not None and item.area_sqft < req.min_area_sqft:
            continue
        if req_amenities:
            item_amenities = {a.strip().lower() for a in item.amenities}
            if not req_amenities.issubset(item_amenities):
                continue

        dist: float | None = None
        if has_geo:
            dist = haversine_km(
                req.latitude, req.longitude, item.latitude, item.longitude  # type: ignore[arg-type]
            )
            if dist > req.radius_km:
                continue

        hits.append(
            GeospatialSearchHit(
                listing_id=item.listing_id,
                property_id=item.property_id,
                property_name=item.property_name,
                city=item.city,
                locality=item.locality,
                property_type=item.property_type,
                bedrooms=item.bedrooms,
                area_sqft=item.area_sqft,
                furnishing_status=item.furnishing_status,
                asking_rent=item.asking_rent,
                distance_km=dist,
            )
        )

    if req.sort_by == SortBy.price_asc:
        hits.sort(key=lambda h: h.asking_rent)
    elif req.sort_by == SortBy.price_desc:
        hits.sort(key=lambda h: h.asking_rent, reverse=True)
    elif has_geo:
        hits.sort(key=lambda h: h.distance_km if h.distance_km is not None else float("inf"))
    else:
        hits.sort(key=lambda h: h.asking_rent)

    total = len(hits)
    rents = [h.asking_rent for h in hits]
    area = AreaAnalytics(
        matching_count=total,
        average_rent=(
            (sum(rents, Decimal("0.00")) / Decimal(total)).quantize(
                Decimal("0.01"), rounding=ROUND_HALF_UP
            )
            if total > 0
            else None
        ),
        min_rent=min(rents) if total > 0 else None,
        max_rent=max(rents) if total > 0 else None,
    )

    start = (req.page - 1) * req.page_size
    paged = hits[start : start + req.page_size]

    return GeospatialSearchResponse(
        total=total,
        page=req.page,
        page_size=req.page_size,
        distance_method="haversine_wgs84_sphere_r6371.0088km",
        results=paged,
        area_analytics=area,
    )
