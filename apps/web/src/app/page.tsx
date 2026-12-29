import Link from 'next/link';
import { Building2, MapPin, ShieldCheck, Wrench, BarChart3, ArrowRight } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-slate-950 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg tracking-tight">
            <Building2 className="h-6 w-6 text-emerald-400" />
            <span>PropertySphere</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/search" className="text-slate-300 hover:text-white transition">
              Search Listings
            </Link>
            <Link href="/portal/owner" className="text-slate-300 hover:text-white transition">
              Portals
            </Link>
            <Link
              href="/login"
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-medium transition"
            >
              Sign In
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white py-20 px-4">
          <div className="max-w-5xl mx-auto text-center space-y-6">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified Leases • Zero-Overlap Guarantees • Geospatial Discovery
            </span>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
              Unified Property Listings, Rental Lifecycle &amp; Facility Management
            </h1>
            <p className="text-slate-300 max-w-2xl mx-auto text-base sm:text-lg">
              Built for property owners, brokers, prospective &amp; active tenants, facility managers,
              and operations administrators on a single PostgreSQL-backed workflow engine.
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-2">
              <Link
                href="/search"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-semibold transition"
              >
                Explore Properties <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 font-semibold transition"
              >
                Open Role Portal
              </Link>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 py-16 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <MapPin className="h-7 w-7 text-emerald-600" />
            <h2 className="font-semibold text-lg">Geospatial &amp; Radius Search</h2>
            <p className="text-sm text-slate-600">
              Powered by Python FastAPI Haversine distance search with synchronized map/list results and area rent indicators.
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <BarChart3 className="h-7 w-7 text-emerald-600" />
            <h2 className="font-semibold text-lg">Rental Lifecycle &amp; Ledger</h2>
            <p className="text-sm text-slate-600">
              Strict state machines, PostgreSQL exclusion constraints preventing overlapping active leases, rent schedules, and deposit tracking.
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <Wrench className="h-7 w-7 text-emerald-600" />
            <h2 className="font-semibold text-lg">Facility &amp; Maintenance Ops</h2>
            <p className="text-sm text-slate-600">
              End-to-end maintenance triage, SLA target dates, repair cost tracking, and owner expenditure analytics.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
