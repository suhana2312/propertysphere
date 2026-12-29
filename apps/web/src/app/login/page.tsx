'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Building2, LogIn, ShieldCheck } from 'lucide-react';
import { apiFetch } from '@/lib/api';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type LoginForm = z.infer<typeof loginSchema>;

const DEMO_ACCOUNTS = [
  { role: 'Property Owner', name: 'Ananya Sharma', email: 'owner.ananya@propertysphere.edu' },
  { role: 'Broker', name: 'Rohan Mehta', email: 'broker.rohan@propertysphere.edu' },
  { role: 'Prospective Tenant', name: 'Meera Iyer', email: 'prospect.meera@propertysphere.edu' },
  { role: 'Active Tenant', name: 'Kabir Verma', email: 'tenant.kabir@propertysphere.edu' },
  { role: 'Facility Manager', name: 'Suresh Rao', email: 'facility.suresh@propertysphere.edu' },
  { role: 'Administrator', name: 'Priya Menon', email: 'admin.ops@propertysphere.edu' },
];

const ROUTE_MAP: Record<string, string> = {
  owner: '/portal/owner',
  broker: '/portal/broker',
  prospective_tenant: '/portal/tenant',
  active_tenant: '/portal/tenant',
  facility_manager: '/portal/facility',
  admin: '/portal/admin',
};

export default function LoginPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [demoLoadingEmail, setDemoLoadingEmail] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'owner.ananya@propertysphere.edu',
      password: 'PropertySphere@2026!',
    },
  });

  const performLogin = async (values: LoginForm) => {
    setServerError(null);
    const res = await apiFetch<{
      accessToken: string;
      user: { roles: string[] };
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(values),
    });
    localStorage.setItem('ps_token', res.accessToken);
    const role = res.user.roles[0] ?? 'prospective_tenant';
    router.push(ROUTE_MAP[role] ?? '/portal/tenant');
  };

  const onSubmit = async (values: LoginForm) => {
    try {
      await performLogin(values);
    } catch (err) {
      setServerError((err as Error).message);
    }
  };

  const handleDemoSignIn = async (email: string) => {
    const demoPass = 'PropertySphere@2026!';
    setValue('email', email);
    setValue('password', demoPass);
    setDemoLoadingEmail(email);
    try {
      await performLogin({ email, password: demoPass });
    } catch (err) {
      setServerError(
        `${(err as Error).message} — Verify the Express API is running and NEXT_PUBLIC_API_URL is configured.`
      );
    } finally {
      setDemoLoadingEmail(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full p-8 space-y-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-xl">
            <Building2 className="h-6 w-6 text-emerald-600" />
            <span>Sign in to PropertySphere</span>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
            <ShieldCheck className="h-3.5 w-3.5" /> Demo Ready
          </span>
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

        <div className="pt-4 border-t border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              One-Click Demo Sign In (All 6 Roles)
            </p>
            <span className="text-xs text-slate-500">Password: <code>PropertySphere@2026!</code></span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                disabled={demoLoadingEmail !== null}
                onClick={() => handleDemoSignIn(acc.email)}
                className="flex items-center justify-between p-2.5 text-left rounded-lg border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/50 transition disabled:opacity-60"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900">{acc.role}</p>
                  <p className="text-[11px] text-slate-600">{acc.name}</p>
                  <p className="text-[10px] text-slate-400 truncate">{acc.email}</p>
                </div>
                <LogIn className="h-4 w-4 text-emerald-600 shrink-0" />
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-center text-slate-500">
          Back to <Link href="/" className="text-emerald-600 hover:underline">Home</Link> •{' '}
          <Link href="/register" className="text-emerald-600 hover:underline">Create Account</Link>
        </p>
      </div>
    </div>
  );
}
