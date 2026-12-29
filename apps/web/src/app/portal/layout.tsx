import Link from 'next/link';
import { ReactNode } from 'react';
import {
  Building2,
  Home,
  Briefcase,
  UserCheck,
  Wrench,
  ShieldAlert,
  Search,
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/portal/owner', label: 'Owner Portal', icon: Home },
  { href: '/portal/broker', label: 'Broker CRM', icon: Briefcase },
  { href: '/portal/tenant', label: 'Tenant Portal', icon: UserCheck },
  { href: '/portal/facility', label: 'Facility Ops', icon: Wrench },
  { href: '/portal/admin', label: 'Admin Console', icon: ShieldAlert },
  { href: '/search', label: 'Public Search', icon: Search },
];

export default function PortalLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex bg-slate-50">
      <aside className="w-64 bg-slate-950 text-slate-200 hidden md:flex flex-col p-4 space-y-6">
        <Link href="/" className="flex items-center gap-2 font-bold text-white text-lg px-2">
          <Building2 className="h-6 w-6 text-emerald-400" />
          <span>PropertySphere</span>
        </Link>
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm hover:bg-slate-800 hover:text-white transition"
              >
                <Icon className="h-4 w-4 text-emerald-400" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white border-b border-slate-200 px-6 flex items-center justify-between">
          <span className="text-sm font-medium text-slate-600">
            Role-Based Operations Portal
          </span>
          <Link href="/login" className="text-xs font-medium text-emerald-700 hover:underline">
            Switch Account
          </Link>
        </header>
        <main className="flex-1 p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
