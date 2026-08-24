import type { Metadata } from 'next';
import { RegisterForm } from '@/components/auth/RegisterForm';

export const metadata: Metadata = { title: 'Create account' };

export default function RegisterPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Create your account</h1>
      <p className="mt-1 text-base text-ink-500">
        Start tracking in a couple of minutes. Default categories are set up for you.
      </p>
      <div className="mt-6">
        <RegisterForm />
      </div>
    </>
  );
}
