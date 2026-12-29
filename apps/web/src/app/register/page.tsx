'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Building2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';

const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Minimum 8 characters'),
  role: z.enum(['prospective_tenant', 'owner', 'broker']),
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'prospective_tenant' },
  });

  const onSubmit = async (values: RegisterForm) => {
    setServerError(null);
    try {
      await apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(values) });
      router.push('/login');
    } catch (err) {
      setServerError((err as Error).message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-8 space-y-5 shadow-xl">
        <div className="flex items-center gap-2 font-bold text-xl text-slate-900">
          <Building2 className="h-6 w-6 text-emerald-600" />
          <span>Create PropertySphere Account</span>
        </div>
        {serverError && <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{serverError}</div>}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Full Name</label>
            <input {...register('fullName')} className="w-full px-3 py-2 rounded-lg border text-sm" />
            {errors.fullName && <p className="text-xs text-red-600 mt-1">{errors.fullName.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input type="email" {...register('email')} className="w-full px-3 py-2 rounded-lg border text-sm" />
            {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input type="password" {...register('password')} className="w-full px-3 py-2 rounded-lg border text-sm" />
            {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Account Role</label>
            <select {...register('role')} className="w-full px-3 py-2 rounded-lg border text-sm">
              <option value="prospective_tenant">Prospective Tenant</option>
              <option value="owner">Property Owner</option>
              <option value="broker">Broker</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm"
          >
            {isSubmitting ? 'Creating account...' : 'Register'}
          </button>
        </form>
        <p className="text-xs text-center text-slate-500">
          Already registered? <Link href="/login" className="text-emerald-600 hover:underline">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
