import uuid
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from .analytics import compute_portfolio_analytics
from .geospatial import search_listings_geospatial
from .models import (
    GeospatialSearchRequest,
    GeospatialSearchResponse,
    PortfolioAnalyticsRequest,
    PortfolioAnalyticsResponse,
)

app = FastAPI(
    title="PropertySphere Analytics & Geospatial Search Service",
    version="1.0.0",
    description="Bounded Python FastAPI service for portfolio analytics and Haversine geospatial search.",
)


@app.middleware("http")
async def attach_request_id(request: Request, call_next):
    request_id = request.headers.get("X-Request-ID") or str(uuid.uuid4())
    response = await call_next(request)
    response.headers["X-Request-ID"] = request_id
    return response


@app.exception_handler(Exception)
async def safe_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"error": "internal_server_error", "message": "Analytics service error"},
    )


@app.get("/")
async def root():
    return {
        "service": "PropertySphere Analytics & Geospatial Search Service",
        "version": "1.0.0",
        "status": "ok",
        "docs": "/docs",
        "health": "/health",
        "ready": "/ready",
    }


@app.get("/health")
async def health():
    return {"status": "ok", "service": "analytics-search"}


@app.get("/ready")
async def ready():
    return {"status": "ready", "service": "analytics-search"}


@app.post("/analytics/portfolio", response_model=PortfolioAnalyticsResponse)
async def portfolio_analytics(payload: PortfolioAnalyticsRequest):
    return compute_portfolio_analytics(payload)


@app.post("/search/geospatial", response_model=GeospatialSearchResponse)
async def geospatial_search(payload: GeospatialSearchRequest):
    return search_listings_geospatial(payload)
