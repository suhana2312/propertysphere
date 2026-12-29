from datetime import date
from decimal import Decimal
from enum import Enum
from typing import List, Optional
from pydantic import BaseModel, Field, field_validator


class UnitOccupancyInput(BaseModel):
    unit_id: str
    property_id: str
    is_eligible: bool = True
    is_occupied: bool = False


class LeaseIncomeInput(BaseModel):
    property_id: str
    monthly_rent: Decimal = Field(gt=0)
    is_active: bool = True


class PropertyValuationInput(BaseModel):
    property_id: str
    estimated_valuation: Decimal = Field(gt=0)
    annual_operating_expenses: Decimal = Field(default=Decimal("0"), ge=0)


class RentScheduleInput(BaseModel):
    schedule_id: str
    lease_id: str
    property_id: str
    due_date: date
    amount_due: Decimal = Field(gt=0)
    amount_paid: Decimal = Field(default=Decimal("0"), ge=0)
    status: str


class MaintenanceCostInput(BaseModel):
    request_id: str
    property_id: str
    unit_id: str
    actual_cost: Decimal = Field(default=Decimal("0"), ge=0)
    recorded_month: str = Field(pattern=r"^\d{4}-\d{2}$")


class PortfolioAnalyticsRequest(BaseModel):
    reporting_date: date
    units: List[UnitOccupancyInput] = Field(default_factory=list)
    leases: List[LeaseIncomeInput] = Field(default_factory=list)
    properties: List[PropertyValuationInput] = Field(default_factory=list)
    rent_schedules: List[RentScheduleInput] = Field(default_factory=list)
    maintenance_records: List[MaintenanceCostInput] = Field(default_factory=list)
    grm_multiplier: Decimal = Field(default=Decimal("18.0"), gt=0)


class PropertyYieldOutput(BaseModel):
    property_id: str
    annualized_rent: Decimal
    gross_yield_pct: Decimal
    net_yield_pct: Decimal
    illustrative_grm_valuation: Decimal
    valuation_disclaimer: str


class PortfolioAnalyticsResponse(BaseModel):
    reporting_date: date
    eligible_units: int
    occupied_units: int
    occupancy_rate_pct: Decimal
    total_annualized_rent: Decimal
    total_arrears: Decimal
    overdue_schedule_count: int
    total_maintenance_cost: Decimal
    average_maintenance_cost: Decimal
    maintenance_by_property: dict[str, Decimal]
    maintenance_by_unit: dict[str, Decimal]
    maintenance_by_month: dict[str, Decimal]
    property_yields: List[PropertyYieldOutput]


class SortBy(str, Enum):
    distance = "distance"
    price_asc = "price_asc"
    price_desc = "price_desc"


class ListingSearchItem(BaseModel):
    listing_id: str
    property_id: str
    property_name: str
    property_type: str
    city: str
    locality: str
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    bedrooms: int = Field(ge=0)
    bathrooms: float = Field(ge=0)
    area_sqft: int = Field(gt=0)
    furnishing_status: str
    asking_rent: Decimal = Field(gt=0)
    amenities: List[str] = Field(default_factory=list)
    available_from: date
    is_available: bool = True


class GeospatialSearchRequest(BaseModel):
    listings: List[ListingSearchItem] = Field(default_factory=list)
    latitude: Optional[float] = Field(default=None, ge=-90, le=90)
    longitude: Optional[float] = Field(default=None, ge=-180, le=180)
    radius_km: float = Field(default=25.0, gt=0, le=500)
    city: Optional[str] = None
    locality: Optional[str] = None
    property_type: Optional[str] = None
    min_rent: Optional[Decimal] = Field(default=None, ge=0)
    max_rent: Optional[Decimal] = Field(default=None, ge=0)
    min_bedrooms: Optional[int] = Field(default=None, ge=0)
    furnishing_status: Optional[str] = None
    required_amenities: List[str] = Field(default_factory=list)
    available_by: Optional[date] = None
    min_area_sqft: Optional[int] = Field(default=None, gt=0)
    sort_by: SortBy = SortBy.distance
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=20, ge=1, le=100)

    @field_validator("max_rent")
    @classmethod
    def check_rent_range(cls, v: Optional[Decimal], info):
        min_r = info.data.get("min_rent")
        if v is not None and min_r is not None and v < min_r:
            raise ValueError("max_rent must be >= min_rent")
        return v


class GeospatialSearchHit(BaseModel):
    listing_id: str
    property_id: str
    property_name: str
    city: str
    locality: str
    property_type: str
    bedrooms: int
    area_sqft: int
    furnishing_status: str
    asking_rent: Decimal
    distance_km: Optional[float] = None


class AreaAnalytics(BaseModel):
    matching_count: int
    average_rent: Optional[Decimal] = None
    min_rent: Optional[Decimal] = None
    max_rent: Optional[Decimal] = None


class GeospatialSearchResponse(BaseModel):
    total: int
    page: int
    page_size: int
    distance_method: str
    results: List[GeospatialSearchHit]
    area_analytics: AreaAnalytics
