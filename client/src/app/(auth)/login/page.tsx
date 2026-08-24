import type { Metadata } from 'next';
import { LoginForm } from '@/components/auth/LoginForm';

export const metadata: Metadata = { title: 'Sign in' };

export default function LoginPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
      <p className="mt-1 text-base text-ink-500">Welcome back. Pick up where you left off.</p>
      <div className="mt-6">
        <LoginForm />
      </div>
    </>
  );
}
