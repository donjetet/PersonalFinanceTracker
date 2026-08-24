'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { errorMessage } from '@/lib/utils';
import { useAuth } from '@/providers/AuthProvider';

const schema = z.object({
  name: z.string().min(2, 'Use at least 2 characters').max(100),
  email: z.string().min(1, 'Enter your email').email('Enter a valid email address'),
  password: z.string().min(8, 'Use at least 8 characters').max(100),
});

type FormData = z.infer<typeof schema>;

export function RegisterForm() {
  const { register: signUp } = useAuth();
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setFormError(null);
    try {
      await signUp(data.name, data.email, data.password);
      toast.success('Account created');
      router.push('/dashboard');
    } catch (err) {
      setFormError(errorMessage(err, 'Could not create the account'));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {formError && <Alert tone="error">{formError}</Alert>}

      <Input
        label="Name"
        autoComplete="name"
        placeholder="Alex Doe"
        required
        error={errors.name?.message}
        {...register('name')}
      />

      <Input
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        required
        error={errors.email?.message}
        {...register('email')}
      />

      <PasswordInput
        label="Password"
        autoComplete="new-password"
        placeholder="At least 8 characters"
        hint="Use 8 characters or more."
        required
        error={errors.password?.message}
        {...register('password')}
      />

      <Button type="submit" size="lg" fullWidth isLoading={isSubmitting}>
        Create account
      </Button>

      <p className="text-center text-sm text-ink-500">
        Already have an account?{' '}
        <Link href="/login" className="font-medium text-accent-600 hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
