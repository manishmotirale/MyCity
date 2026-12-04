import type { Metadata } from 'next';
import { RegisterForm } from '@/components/auth/RegisterForm';
import { enabledOAuthProviders } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Create an account',
};

export default function RegisterPage() {
  return (
    <RegisterForm
      google={enabledOAuthProviders.google}
      github={enabledOAuthProviders.github}
    />
  );
}
