'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Building2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values: LoginForm) => {
    setServerError(null);
    try {
      const res = await apiFetch<{
        accessToken: string;
        user: { roles: string[] };
      }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      localStorage.setItem('ps_token', res.accessToken);
      const role = res.user.roles[0] ?? 'prospective_tenant';
      const routeMap: Record<string, string> = {
        owner: '/portal/owner',
        broker: '/portal/broker',
        prospective_tenant: '/portal/tenant',
        active_tenant: '/portal/tenant',
        facility_manager: '/portal/facility',
        admin: '/portal/admin',
      };
      router.push(routeMap[role] ?? '/portal/tenant');
    } catch (err) {
      setServerError((err as Error).message);
    }
  };

  const demoAccounts = [
    { label: 'Owner (Ananya)', email: 'owner.ananya@propertysphere.edu' },
    { label: 'Broker (Rohan)', email: 'broker.rohan@propertysphere.edu' },
    { label: 'Prospect (Meera)', email: 'prospect.meera@propertysphere.edu' },
    { label: 'Tenant (Kabir)', email: 'tenant.kabir@propertysphere.edu' },
    { label: 'Facility (Suresh)', email: 'facility.suresh@propertysphere.edu' },
    { label: 'Admin (Priya)', email: 'admin.ops@propertysphere.edu' },
  ];

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-8 space-y-6 shadow-xl">
        <div className="flex items-center gap-2 text-slate-900 font-bold text-xl">
          <Building2 className="h-6 w-6 text-emerald-600" />
          <span>Sign in to PropertySphere</span>
        </div>

        {serverError && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input
              type="email"
              {...register('email')}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input
              type="password"
              {...register('password')}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>}
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm disabled:opacity-60"
          >
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="pt-4 border-t border-slate-200 space-y-2">
          <p className="text-xs font-medium text-slate-500">Demo Accounts (Synthetic Seed Data):</p>
          <div className="flex flex-wrap gap-1.5">
            {demoAccounts.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => {
                  setValue('email', acc.email);
                  setValue('password', 'PropertySphere@2026!');
                }}
                className="px-2 py-1 text-xs rounded bg-slate-100 hover:bg-slate-200 text-slate-700"
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-center text-slate-500">
          Back to <Link href="/" className="text-emerald-600 hover:underline">Home</Link>
        </p>
      </div>
    </div>
  );
}
