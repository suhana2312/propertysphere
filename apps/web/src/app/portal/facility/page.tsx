'use client';

import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';

interface MaintenanceItem {
  id: string;
  title: string;
  category: string;
  urgency: string;
  status: string;
  estimated_cost: string;
  actual_cost: string;
}

export default function FacilityPortalPage() {
  const token = typeof window !== 'undefined' ? localStorage.getItem('ps_token') ?? '' : '';
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['facility-maintenance'],
    queryFn: () => apiFetch<{ data: MaintenanceItem[] }>('/maintenance', { token }),
    enabled: Boolean(token),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Facility Manager Operations</h1>
        <p className="text-sm text-slate-600">
          Triage assigned maintenance tickets, set target dates, record repair costs, and resolve work orders.
        </p>
      </div>
      {isLoading && <div className="h-32 bg-slate-200 animate-pulse rounded-xl" />}
      {isError && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-xl text-sm text-red-800">
          {(error as Error).message}
        </div>
      )}
      {data?.data && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Issue</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Urgency</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actual Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.data.map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-3 font-medium">{m.title}</td>
                  <td className="px-4 py-3 capitalize">{m.category}</td>
                  <td className="px-4 py-3 capitalize">{m.urgency}</td>
                  <td className="px-4 py-3 capitalize">{m.status.replace('_', ' ')}</td>
                  <td className="px-4 py-3">₹{m.actual_cost}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
