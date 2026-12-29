'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';

interface LeaseItem {
  id: string;
  property_id?: string;
  unit_id: string;
  property_name: string;
  unit_number: string;
  start_date: string;
  end_date: string;
  monthly_rent: string;
  status: string;
  contract_status: string;
}

interface RentScheduleItem {
  id: string;
  lease_id: string;
  property_name: string;
  unit_number: string;
  due_date: string;
  amount_due: string;
  amount_paid: string;
  status: string;
}

interface ApplicationItem {
  id: string;
  property_name: string;
  unit_number: string;
  status: string;
}

export default function TenantPortalPage() {
  const qc = useQueryClient();
  const token = typeof window !== 'undefined' ? localStorage.getItem('ps_token') ?? '' : '';
  const [payMsg, setPayMsg] = useState<string | null>(null);

  const leasesQ = useQuery({
    queryKey: ['tenant-leases'],
    queryFn: () => apiFetch<{ data: LeaseItem[] }>('/leases', { token }),
    enabled: Boolean(token),
  });

  const schedulesQ = useQuery({
    queryKey: ['tenant-schedules'],
    queryFn: () => apiFetch<{ data: RentScheduleItem[] }>('/rent-schedules', { token }),
    enabled: Boolean(token),
  });

  const appsQ = useQuery({
    queryKey: ['tenant-apps'],
    queryFn: () => apiFetch<{ data: ApplicationItem[] }>('/applications', { token }),
    enabled: Boolean(token),
  });

  const payMutation = useMutation({
    mutationFn: (s: RentScheduleItem) =>
      apiFetch<{ payment: { provider_session_id: string } }>('/payments/sandbox/checkout', {
        method: 'POST',
        token,
        body: JSON.stringify({
          leaseId: s.lease_id,
          rentScheduleId: s.id,
          amount: Number(s.amount_due) - Number(s.amount_paid),
          currency: 'INR',
        }),
      }),
    onSuccess: (res) => {
      setPayMsg(`Sandbox checkout created: ${res.payment.provider_session_id}`);
      qc.invalidateQueries({ queryKey: ['tenant-schedules'] });
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tenant &amp; Applicant Portal</h1>
        <p className="text-sm text-slate-600">
          Track rental applications, active leases, rent schedules, sandbox payments, and maintenance requests.
        </p>
      </div>

      {!token && (
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-sm text-amber-900">
          Sign in as Prospective or Active Tenant to view live applications, leases, and rent schedules.
        </div>
      )}

      {payMsg && (
        <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl text-sm text-emerald-900">
          {payMsg}
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 font-semibold text-sm">
          Active &amp; Pending Leases ({leasesQ.data?.data.length ?? 0})
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-2.5">Property / Unit</th>
              <th className="px-4 py-2.5">Term</th>
              <th className="px-4 py-2.5">Monthly Rent</th>
              <th className="px-4 py-2.5">Contract</th>
              <th className="px-4 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(leasesQ.data?.data ?? []).map((l) => (
              <tr key={l.id}>
                <td className="px-4 py-2.5 font-medium">{l.property_name} ({l.unit_number})</td>
                <td className="px-4 py-2.5">{l.start_date} to {l.end_date}</td>
                <td className="px-4 py-2.5">₹{l.monthly_rent}</td>
                <td className="px-4 py-2.5 capitalize">{l.contract_status.replace('_', ' ')}</td>
                <td className="px-4 py-2.5 capitalize font-semibold text-emerald-700">{l.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 font-semibold text-sm">
          Rent Payment Schedules ({schedulesQ.data?.data.length ?? 0})
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-2.5">Property</th>
              <th className="px-4 py-2.5">Due Date</th>
              <th className="px-4 py-2.5">Due / Paid</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(schedulesQ.data?.data ?? []).map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-2.5 font-medium">{s.property_name} ({s.unit_number})</td>
                <td className="px-4 py-2.5">{s.due_date}</td>
                <td className="px-4 py-2.5">₹{s.amount_due} / ₹{s.amount_paid}</td>
                <td className="px-4 py-2.5 capitalize">{s.status.replace('_', ' ')}</td>
                <td className="px-4 py-2.5">
                  {s.status !== 'paid' && (
                    <button
                      type="button"
                      onClick={() => payMutation.mutate(s)}
                      className="px-3 py-1 rounded bg-emerald-600 text-white text-xs font-medium"
                    >
                      Sandbox Pay
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 font-semibold text-sm">
          Rental Applications ({appsQ.data?.data.length ?? 0})
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-2.5">Property</th>
              <th className="px-4 py-2.5">Unit</th>
              <th className="px-4 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(appsQ.data?.data ?? []).map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-2.5 font-medium">{a.property_name}</td>
                <td className="px-4 py-2.5">{a.unit_number}</td>
                <td className="px-4 py-2.5 capitalize">{a.status.replace('_', ' ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
