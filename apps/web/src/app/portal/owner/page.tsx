'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Plus, CheckCircle2, XCircle, Building2 } from 'lucide-react';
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
  property_yields: { property_id: string; gross_yield_pct: string; net_yield_pct: string }[];
}

interface PropertyItem {
  id: string;
  name: string;
  city: string;
  locality: string;
  property_type: string;
  total_units: string;
  available_units: string;
}

interface ApplicationItem {
  id: string;
  listing_title: string;
  property_name: string;
  unit_number: string;
  applicant_name: string;
  monthly_income: string;
  status: string;
}

export default function OwnerPortalPage() {
  const qc = useQueryClient();
  const token = typeof window !== 'undefined' ? localStorage.getItem('ps_token') ?? '' : '';
  const [showCreate, setShowCreate] = useState(false);
  const [propName, setPropName] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [locality, setLocality] = useState('Indiranagar');
  const [valuation, setValuation] = useState('45000000');

  const analyticsQ = useQuery({
    queryKey: ['owner-portfolio'],
    queryFn: () => apiFetch<{ data: PortfolioAnalytics }>('/analytics/owner/portfolio', { token }),
    enabled: Boolean(token),
  });

  const propsQ = useQuery({
    queryKey: ['owner-properties'],
    queryFn: () => apiFetch<{ data: PropertyItem[] }>('/properties', { token }),
    enabled: Boolean(token),
  });

  const appsQ = useQuery({
    queryKey: ['owner-applications'],
    queryFn: () => apiFetch<{ data: ApplicationItem[] }>('/applications', { token }),
    enabled: Boolean(token),
  });

  const createProp = useMutation({
    mutationFn: () =>
      apiFetch('/properties', {
        method: 'POST',
        token,
        body: JSON.stringify({
          name: propName,
          propertyType: 'apartment',
          description: 'Managed residential property added from Owner Portal.',
          addressLine1: '100 Feet Road',
          locality,
          city,
          state: 'Karnataka',
          postalCode: '560038',
          latitude: 12.978,
          longitude: 77.64,
          estimatedValuation: Number(valuation),
          amenities: ['Security', 'Power Backup'],
        }),
      }),
    onSuccess: () => {
      setShowCreate(false);
      setPropName('');
      qc.invalidateQueries({ queryKey: ['owner-properties'] });
      qc.invalidateQueries({ queryKey: ['owner-portfolio'] });
    },
  });

  const decideApp = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'approved' | 'rejected' }) =>
      apiFetch(`/applications/${id}/decision`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['owner-applications'] }),
  });

  const chartData =
    analyticsQ.data?.data.property_yields.map((y, idx) => ({
      name: `Prop ${idx + 1}`,
      grossYield: Number(y.gross_yield_pct),
      netYield: Number(y.net_yield_pct),
    })) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Property Owner Portfolio</h1>
          <p className="text-sm text-slate-600">
            Live PostgreSQL &amp; FastAPI portfolio metrics, property management, and application approvals.
          </p>
        </div>
        {token && (
          <button
            type="button"
            onClick={() => setShowCreate((s) => !s)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
          >
            <Plus className="h-4 w-4" /> Add Property
          </button>
        )}
      </div>

      {!token && (
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-sm text-amber-900">
          Sign in with an Owner account to view and manage live properties, units, and analytics.
        </div>
      )}

      {showCreate && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Property Name</label>
            <input value={propName} onChange={(e) => setPropName(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="e.g. Skyline Residency" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">City</label>
            <input value={city} onChange={(e) => setCity(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Locality</label>
            <input value={locality} onChange={(e) => setLocality(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
          <button
            type="button"
            onClick={() => createProp.mutate()}
            disabled={!propName.trim() || createProp.isPending}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold disabled:opacity-50"
          >
            {createProp.isPending ? 'Saving...' : 'Save Property'}
          </button>
        </div>
      )}

      {analyticsQ.data?.data && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <p className="text-xs text-slate-500">Occupancy Rate</p>
            <p className="text-2xl font-bold text-slate-900">{analyticsQ.data.data.occupancy_rate_pct}%</p>
            <p className="text-xs text-slate-500">{analyticsQ.data.data.occupied_units} / {analyticsQ.data.data.eligible_units} units</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <p className="text-xs text-slate-500">Annualized Rent</p>
            <p className="text-2xl font-bold text-emerald-700">₹{analyticsQ.data.data.total_annualized_rent}</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <p className="text-xs text-slate-500">Rent Arrears</p>
            <p className="text-2xl font-bold text-amber-700">₹{analyticsQ.data.data.total_arrears}</p>
            <p className="text-xs text-slate-500">{analyticsQ.data.data.overdue_schedule_count} overdue</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <p className="text-xs text-slate-500">Maintenance Spend</p>
            <p className="text-2xl font-bold text-slate-900">₹{analyticsQ.data.data.total_maintenance_cost}</p>
          </div>
        </div>
      )}

      {chartData.length > 0 && (
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <h2 className="font-semibold text-sm text-slate-900 mb-3">Gross vs. Net Rental Yield (%)</h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="grossYield" fill="#059669" radius={[4, 4, 0, 0]} />
                <Bar dataKey="netYield" fill="#0f172a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {propsQ.data?.data && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 font-semibold text-sm flex items-center gap-2">
            <Building2 className="h-4 w-4 text-emerald-600" /> Owned Properties ({propsQ.data.data.length})
          </div>
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Property</th>
                <th className="px-4 py-2.5">Location</th>
                <th className="px-4 py-2.5">Type</th>
                <th className="px-4 py-2.5">Units (Avail / Total)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {propsQ.data.data.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-2.5 font-medium">{p.name}</td>
                  <td className="px-4 py-2.5 text-slate-600">{p.locality}, {p.city}</td>
                  <td className="px-4 py-2.5 capitalize">{p.property_type.replace('_', ' ')}</td>
                  <td className="px-4 py-2.5">{p.available_units} / {p.total_units}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {appsQ.data?.data && appsQ.data.data.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 font-semibold text-sm">
            Rental Applications
          </div>
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Applicant</th>
                <th className="px-4 py-2.5">Property / Unit</th>
                <th className="px-4 py-2.5">Monthly Income</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {appsQ.data.data.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-2.5 font-medium">{a.applicant_name}</td>
                  <td className="px-4 py-2.5">{a.property_name} ({a.unit_number})</td>
                  <td className="px-4 py-2.5">₹{a.monthly_income}</td>
                  <td className="px-4 py-2.5 capitalize">{a.status.replace('_', ' ')}</td>
                  <td className="px-4 py-2.5 flex gap-2">
                    {['submitted', 'under_review'].includes(a.status) && (
                      <>
                        <button
                          type="button"
                          onClick={() => decideApp.mutate({ id: a.id, status: 'approved' })}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 text-white text-xs"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => decideApp.mutate({ id: a.id, status: 'rejected' })}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-600 text-white text-xs"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
