'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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
  const qc = useQueryClient();
  const token = typeof window !== 'undefined' ? localStorage.getItem('ps_token') ?? '' : '';
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['facility-maintenance'],
    queryFn: () => apiFetch<{ data: MaintenanceItem[] }>('/maintenance', { token }),
    enabled: Boolean(token),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'in_progress' | 'resolved' | 'closed' }) =>
      apiFetch(`/maintenance/${id}/status`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({
          status,
          actualCost: status === 'resolved' ? 1850 : undefined,
          resolutionNotes: status === 'resolved' ? 'Resolved by Facility Manager.' : undefined,
        }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['facility-maintenance'] }),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Facility Manager Operations</h1>
        <p className="text-sm text-slate-600">
          Triage assigned maintenance tickets, transition work order states, and record repair costs.
        </p>
      </div>
      {!token && (
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-sm text-amber-900">
          Sign in with a Facility Manager account to manage maintenance tickets.
        </div>
      )}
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
                <th className="px-4 py-3">Actions</th>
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
                  <td className="px-4 py-3 flex gap-2">
                    {m.status === 'assigned' && (
                      <button
                        type="button"
                        onClick={() => updateStatus.mutate({ id: m.id, status: 'in_progress' })}
                        className="px-2.5 py-1 rounded bg-slate-900 text-white text-xs"
                      >
                        Start Work
                      </button>
                    )}
                    {m.status === 'in_progress' && (
                      <button
                        type="button"
                        onClick={() => updateStatus.mutate({ id: m.id, status: 'resolved' })}
                        className="px-2.5 py-1 rounded bg-emerald-600 text-white text-xs"
                      >
                        Resolve
                      </button>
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
