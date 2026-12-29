'use client';

import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';

interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  roles: string[];
}

interface AuditLog {
  id: string;
  action: string;
  entity_type: string;
  actor_role: string;
  created_at: string;
}

export default function AdminPortalPage() {
  const token = typeof window !== 'undefined' ? localStorage.getItem('ps_token') ?? '' : '';

  const usersQ = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => apiFetch<{ data: AdminUser[] }>('/admin/users', { token }),
    enabled: Boolean(token),
  });

  const logsQ = useQuery({
    queryKey: ['admin-audit-logs'],
    queryFn: () => apiFetch<{ data: AuditLog[] }>('/admin/audit-logs', { token }),
    enabled: Boolean(token),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Administrator Operations Console</h1>
        <p className="text-sm text-slate-600">
          Least-privilege governance: user &amp; role directory, property moderation, audit logs, and failed-job monitoring.
        </p>
      </div>

      {!token && (
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-sm text-amber-900">
          Sign in with an Administrator account to inspect users, audit logs, and background jobs.
        </div>
      )}

      {usersQ.data?.data && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 font-semibold text-sm">
            Platform Users ({usersQ.data.data.length})
          </div>
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Name</th>
                <th className="px-4 py-2.5">Email</th>
                <th className="px-4 py-2.5">Roles</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {usersQ.data.data.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-2.5 font-medium">{u.full_name}</td>
                  <td className="px-4 py-2.5 text-slate-600">{u.email}</td>
                  <td className="px-4 py-2.5">{u.roles.join(', ')}</td>
                  <td className="px-4 py-2.5">{u.is_active ? 'Active' : 'Disabled'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {logsQ.data?.data && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 font-semibold text-sm">
            Recent Audit Logs ({logsQ.data.data.length})
          </div>
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Action</th>
                <th className="px-4 py-2.5">Entity</th>
                <th className="px-4 py-2.5">Actor Role</th>
                <th className="px-4 py-2.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logsQ.data.data.map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-2.5 font-medium">{l.action}</td>
                  <td className="px-4 py-2.5">{l.entity_type}</td>
                  <td className="px-4 py-2.5">{l.actor_role}</td>
                  <td className="px-4 py-2.5 text-slate-600">{new Date(l.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
