'use client';

export default function AdminPortalPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Administrator Operations Console</h1>
        <p className="text-sm text-slate-600">
          Least-privilege governance: role assignments, property moderation, payment reconciliation, audit logs, and failed-job recovery.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <h2 className="font-semibold text-slate-900">Audit Logs &amp; Security Events</h2>
          <p className="text-xs text-slate-600 mt-1">
            Tracks lease activations, role changes, document access, and webhook verifications with correlation IDs.
          </p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <h2 className="font-semibold text-slate-900">Background Jobs &amp; Failed-Job Recovery</h2>
          <p className="text-xs text-slate-600 mt-1">
            Monitors BullMQ notification queues and `failed_jobs` dead-letter entries for controlled replay.
          </p>
        </div>
      </div>
    </div>
  );
}
