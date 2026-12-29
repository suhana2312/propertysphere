from decimal import Decimal, ROUND_HALF_UP
from collections import defaultdict
from .models import (
    PortfolioAnalyticsRequest,
    PortfolioAnalyticsResponse,
    PropertyYieldOutput,
)

VALUATION_DISCLAIMER = (
    "Illustrative educational GRM indicator only; not a certified appraisal."
)


def _q2(val: Decimal) -> Decimal:
    return val.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def compute_portfolio_analytics(req: PortfolioAnalyticsRequest) -> PortfolioAnalyticsResponse:
    eligible = [u for u in req.units if u.is_eligible]
    eligible_count = len(eligible)
    occupied_count = sum(1 for u in eligible if u.is_occupied)
    occupancy_rate = (
        _q2((Decimal(occupied_count) / Decimal(eligible_count)) * Decimal("100"))
        if eligible_count > 0
        else Decimal("0.00")
    )

    annual_rent_by_prop: dict[str, Decimal] = defaultdict(lambda: Decimal("0.00"))
    for lease in req.leases:
        if lease.is_active:
            annual_rent_by_prop[lease.property_id] += lease.monthly_rent * Decimal("12")

    total_annual_rent = _q2(sum(annual_rent_by_prop.values(), Decimal("0.00")))

    property_yields: list[PropertyYieldOutput] = []
    for prop in req.properties:
        ann_rent = _q2(annual_rent_by_prop.get(prop.property_id, Decimal("0.00")))
        gross_yield = _q2((ann_rent / prop.estimated_valuation) * Decimal("100"))
        net_income = max(Decimal("0.00"), ann_rent - prop.annual_operating_expenses)
        net_yield = _q2((net_income / prop.estimated_valuation) * Decimal("100"))
        grm_val = _q2(ann_rent * req.grm_multiplier)
        property_yields.append(
            PropertyYieldOutput(
                property_id=prop.property_id,
                annualized_rent=ann_rent,
                gross_yield_pct=gross_yield,
                net_yield_pct=net_yield,
                illustrative_grm_valuation=grm_val,
                valuation_disclaimer=VALUATION_DISCLAIMER,
            )
        )

    total_arrears = Decimal("0.00")
    overdue_count = 0
    for sched in req.rent_schedules:
        if sched.status in ("cancelled", "adjusted", "paid"):
            continue
        if sched.due_date <= req.reporting_date:
            unpaid = max(Decimal("0.00"), sched.amount_due - sched.amount_paid)
            if unpaid > Decimal("0.00"):
                total_arrears += unpaid
                overdue_count += 1

    maint_by_prop: dict[str, Decimal] = defaultdict(lambda: Decimal("0.00"))
    maint_by_unit: dict[str, Decimal] = defaultdict(lambda: Decimal("0.00"))
    maint_by_month: dict[str, Decimal] = defaultdict(lambda: Decimal("0.00"))
    total_maint = Decimal("0.00")

    for m in req.maintenance_records:
        total_maint += m.actual_cost
        maint_by_prop[m.property_id] += m.actual_cost
        maint_by_unit[m.unit_id] += m.actual_cost
        maint_by_month[m.recorded_month] += m.actual_cost

    avg_maint = (
        _q2(total_maint / Decimal(len(req.maintenance_records)))
        if req.maintenance_records
        else Decimal("0.00")
    )

    return PortfolioAnalyticsResponse(
        reporting_date=req.reporting_date,
        eligible_units=eligible_count,
        occupied_units=occupied_count,
        occupancy_rate_pct=occupancy_rate,
        total_annualized_rent=total_annual_rent,
        total_arrears=_q2(total_arrears),
        overdue_schedule_count=overdue_count,
        total_maintenance_cost=_q2(total_maint),
        average_maintenance_cost=avg_maint,
        maintenance_by_property={k: _q2(v) for k, v in maint_by_prop.items()},
        maintenance_by_unit={k: _q2(v) for k, v in maint_by_unit.items()},
        maintenance_by_month={k: _q2(v) for k, v in sorted(maint_by_month.items())},
        property_yields=property_yields,
    )
