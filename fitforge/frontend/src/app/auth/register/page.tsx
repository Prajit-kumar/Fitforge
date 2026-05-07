'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { authService } from '@/services/auth';
import { useAuthStore } from '@/store/auth';

type FormValues = {
  fullName: string;
  email: string;
  password: string;
  age?: number;
  weight?: number;
  height?: number;
};

export default function RegisterPage() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>();

  async function onSubmit(v: FormValues) {
    try {
      const user = await authService.register({
        fullName: v.fullName,
        email: v.email,
        password: v.password,
        age: v.age ? Number(v.age) : undefined,
        weight: v.weight ? Number(v.weight) : undefined,
        height: v.height ? Number(v.height) : undefined,
      });
      setUser(user);
      toast.success('Account created. Welcome aboard!');
      router.push('/dashboard');
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Registration failed');
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Create your FitForge account</h1>
        <p className="text-sm text-white/50 mt-1">It only takes a minute.</p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <Input
          label="Full name"
          placeholder="Alex Johnson"
          error={errors.fullName?.message}
          {...register('fullName', { required: 'Required', minLength: 2 })}
        />
        <Input
          label="Email"
          type="email"
          placeholder="you@fitforge.app"
          error={errors.email?.message}
          {...register('email', { required: 'Required' })}
        />
        <Input
          label="Password"
          type="password"
          placeholder="At least 8 characters"
          error={errors.password?.message}
          {...register('password', { required: 'Required', minLength: 8 })}
        />
        <div className="grid grid-cols-3 gap-3">
          <Input label="Age" type="number" placeholder="28" {...register('age')} />
          <Input label="Weight (kg)" type="number" step="0.1" placeholder="70.5" {...register('weight')} />
          <Input label="Height (cm)" type="number" step="0.1" placeholder="175" {...register('height')} />
        </div>
        <Button type="submit" loading={isSubmitting} className="w-full">
          Create account
        </Button>
      </form>

      <p className="text-sm text-white/50">
        Already have an account?{' '}
        <Link href="/auth/login" className="text-brand-emerald hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
