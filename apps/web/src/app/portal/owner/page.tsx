'use client';

import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';

interface PortfolioAnalytics {
  reporting_date: string;
  eligible_units: number;
  occupied_units: number;
  occupancy_rate_pct: string;
  total_annualized_rent: string;
  total_arrears: string;
  overdue_schedule_count: number;
  total_maintenance_cost: string;
}

export default function OwnerPortalPage() {
  const token = typeof window !== 'undefined' ? localStorage.getItem('ps_token') ?? '' : '';

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['owner-portfolio'],
    queryFn: () => apiFetch<{ data: PortfolioAnalytics }>('/analytics/owner/portfolio', { token }),
    enabled: Boolean(token),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Property Owner Portfolio</h1>
        <p className="text-sm text-slate-600">
          Server-computed occupancy, annualized rental income, arrears, and maintenance expenditure.
        </p>
      </div>

      {!token && (
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-sm text-amber-900">
          Please sign in with an Owner account to load live portfolio metrics from PostgreSQL &amp; FastAPI.
        </div>
      )}

      {isLoading && <div className="h-32 bg-slate-200 animate-pulse rounded-xl" />}
      {isError && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-xl text-sm text-red-800">
          {(error as Error).message}
        </div>
      )}

      {data?.data && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <p className="text-xs text-slate-500">Occupancy Rate</p>
            <p className="text-2xl font-bold text-slate-900">{data.data.occupancy_rate_pct}%</p>
            <p className="text-xs text-slate-500">
              {data.data.occupied_units} / {data.data.eligible_units} eligible units
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <p className="text-xs text-slate-500">Annualized Rental Income</p>
            <p className="text-2xl font-bold text-emerald-700">₹{data.data.total_annualized_rent}</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <p className="text-xs text-slate-500">Outstanding Arrears</p>
            <p className="text-2xl font-bold text-amber-700">₹{data.data.total_arrears}</p>
            <p className="text-xs text-slate-500">{data.data.overdue_schedule_count} overdue items</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <p className="text-xs text-slate-500">Maintenance Expenditure</p>
            <p className="text-2xl font-bold text-slate-900">₹{data.data.total_maintenance_cost}</p>
          </div>
        </div>
      )}
    </div>
  );
}
