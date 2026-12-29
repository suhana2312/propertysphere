'use client';

export default function TenantPortalPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tenant &amp; Applicant Portal</h1>
        <p className="text-sm text-slate-600">
          Track rental applications, active lease terms, rent schedules, sandbox payments, security deposits, and maintenance requests.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-1">
          <h2 className="font-semibold text-slate-900">Active Lease &amp; Contract</h2>
          <p className="text-xs text-slate-600">
            Displays lease dates, sandbox e-signature status, authorized lease documents, and renewal requests.
          </p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-1">
          <h2 className="font-semibold text-slate-900">Rent Schedule &amp; Sandbox Pay</h2>
          <p className="text-xs text-slate-600">
            Monthly due dates, partial payment balances, HMAC-verified sandbox checkout, and downloadable receipts.
          </p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-1">
          <h2 className="font-semibold text-slate-900">Maintenance Requests</h2>
          <p className="text-xs text-slate-600">
            Submit issues with urgency &amp; photos, track repair progress, and reopen unresolved tickets.
          </p>
        </div>
      </div>
    </div>
  );
}
