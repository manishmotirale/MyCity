import type { Metadata } from 'next';
import { LoginForm } from '@/components/auth/LoginForm';
import { enabledOAuthProviders } from '@/lib/auth';
import { describeAuthError } from '@/lib/auth-errors';

export const metadata: Metadata = {
  title: 'Sign in',
};

/** Accepts only safe internal paths so an external ?callbackUrl= cannot cause an open redirect. */
function sanitizeCallbackUrl(raw?: string): string {
  if (!raw) return '/';
  if (raw.startsWith('/') && !raw.startsWith('//')) return raw;
  try {
    const base = new URL(process.env.NEXTAUTH_URL || 'http://localhost:3001');
    const parsed = new URL(raw);
    if (parsed.origin === base.origin) {
      return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    }
  } catch {
    // Fall back to home on invalid URLs.
  }
  return '/';
}

// Read on the server so an OAuth failure code in the URL is rendered straight
// away, rather than needing useSearchParams in a client component.
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
}) {
  const { error, callbackUrl } = await searchParams;

  return (
    <LoginForm
      google={enabledOAuthProviders.google}
      github={enabledOAuthProviders.github}
      initialError={describeAuthError(error)}
      callbackUrl={sanitizeCallbackUrl(callbackUrl)}
    />
  );
}
