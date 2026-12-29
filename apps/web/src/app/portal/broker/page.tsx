'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';

interface InquiryItem {
  id: string;
  listing_title: string;
  property_name: string;
  applicant_name: string;
  message: string;
  status: string;
}

interface VisitItem {
  id: string;
  property_name: string;
  visitor_name: string;
  scheduled_start: string;
  status: string;
}

const STAGES = ['open', 'contacted', 'visit_scheduled', 'converted', 'closed'];

export default function BrokerPortalPage() {
  const qc = useQueryClient();
  const [view, setView] = useState<'kanban' | 'table'>('kanban');
  const token = typeof window !== 'undefined' ? localStorage.getItem('ps_token') ?? '' : '';

  const inquiriesQ = useQuery({
    queryKey: ['broker-inquiries'],
    queryFn: () => apiFetch<{ data: InquiryItem[] }>('/inquiries', { token }),
    enabled: Boolean(token),
  });

  const visitsQ = useQuery({
    queryKey: ['broker-visits'],
    queryFn: () => apiFetch<{ data: VisitItem[] }>('/visits', { token }),
    enabled: Boolean(token),
  });

  const updateVisit = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'scheduled' | 'completed' | 'cancelled' }) =>
      apiFetch(`/visits/${id}/status`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['broker-visits'] }),
  });

  const inquiries = inquiriesQ.data?.data ?? [];
  const visits = visitsQ.data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Broker CRM Pipeline</h1>
          <p className="text-sm text-slate-600">
            Assigned property inquiries, site visit scheduling, and lead conversion tracking.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setView('kanban')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium ${view === 'kanban' ? 'bg-slate-900 text-white' : 'bg-white border'}`}
          >
            Kanban
          </button>
          <button
            type="button"
            onClick={() => setView('table')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium ${view === 'table' ? 'bg-slate-900 text-white' : 'bg-white border'}`}
          >
            Table
          </button>
        </div>
      </div>

      {!token && (
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-sm text-amber-900">
          Sign in with a Broker account to manage assigned inquiries and site visits.
        </div>
      )}

      {view === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {STAGES.map((stage) => {
            const items = inquiries.filter((i) => i.status === stage);
            return (
              <div key={stage} className="bg-slate-100 rounded-xl p-3 space-y-2 min-h-[240px]">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                  {stage.replace('_', ' ')} ({items.length})
                </h2>
                {items.map((item) => (
                  <div key={item.id} className="bg-white p-3 rounded-lg border border-slate-200 space-y-1">
                    <p className="font-semibold text-xs text-slate-900">{item.applicant_name}</p>
                    <p className="text-xs text-emerald-700">{item.property_name}</p>
                    <p className="text-xs text-slate-600 line-clamp-2">{item.message}</p>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Lead</th>
                <th className="px-4 py-2.5">Property</th>
                <th className="px-4 py-2.5">Message</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {inquiries.map((i) => (
                <tr key={i.id}>
                  <td className="px-4 py-2.5 font-medium">{i.applicant_name}</td>
                  <td className="px-4 py-2.5">{i.property_name}</td>
                  <td className="px-4 py-2.5 text-slate-600">{i.message}</td>
                  <td className="px-4 py-2.5 capitalize">{i.status.replace('_', ' ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 font-semibold text-sm">
          Scheduled Site Visits ({visits.length})
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-2.5">Visitor</th>
              <th className="px-4 py-2.5">Property</th>
              <th className="px-4 py-2.5">Scheduled</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visits.map((v) => (
              <tr key={v.id}>
                <td className="px-4 py-2.5 font-medium">{v.visitor_name}</td>
                <td className="px-4 py-2.5">{v.property_name}</td>
                <td className="px-4 py-2.5 text-slate-600">{new Date(v.scheduled_start).toLocaleString()}</td>
                <td className="px-4 py-2.5 capitalize">{v.status}</td>
                <td className="px-4 py-2.5 flex gap-2">
                  {v.status === 'requested' && (
                    <button
                      type="button"
                      onClick={() => updateVisit.mutate({ id: v.id, status: 'scheduled' })}
                      className="px-2.5 py-1 rounded bg-slate-900 text-white text-xs"
                    >
                      Confirm
                    </button>
                  )}
                  {v.status === 'scheduled' && (
                    <button
                      type="button"
                      onClick={() => updateVisit.mutate({ id: v.id, status: 'completed' })}
                      className="px-2.5 py-1 rounded bg-emerald-600 text-white text-xs"
                    >
                      Mark Completed
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
