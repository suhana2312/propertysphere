'use client';

import { useState } from 'react';

const STAGES = ['Open Inquiry', 'Visit Scheduled', 'Visit Completed', 'Application Submitted', 'Approved'];

export default function BrokerPortalPage() {
  const [view, setView] = useState<'kanban' | 'table'>('kanban');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Broker CRM Pipeline</h1>
          <p className="text-sm text-slate-600">
            Manage assigned property inquiries, site visits, follow-ups, and application progress.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setView('kanban')}
            className={`px-3 py-1.5 rounded-lg text-sm ${view === 'kanban' ? 'bg-slate-900 text-white' : 'bg-white border'}`}
          >
            Kanban
          </button>
          <button
            type="button"
            onClick={() => setView('table')}
            className={`px-3 py-1.5 rounded-lg text-sm ${view === 'table' ? 'bg-slate-900 text-white' : 'bg-white border'}`}
          >
            Table
          </button>
        </div>
      </div>

      {view === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {STAGES.map((stage) => (
            <div key={stage} className="bg-slate-100 rounded-xl p-3 space-y-2 min-h-[240px]">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600">{stage}</h2>
              <div className="bg-white p-3 rounded-lg border border-slate-200 text-xs text-slate-500">
                Synced via `/api/v1/inquiries` &amp; `/api/v1/visits` for assigned properties.
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 p-6 text-sm text-slate-600">
          Broker lead table view — displays assigned property inquiries, visit dates, and conversion metrics.
        </div>
      )}
    </div>
  );
}
