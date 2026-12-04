import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Authority Queue',
  description: 'Review community-validated reports, dispatch work, and upload proof of resolution.',
};

export default async function AuthorityLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session || !['AUTHORITY', 'ADMIN'].includes(session.user.role)) {
    redirect('/');
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar user={session.user} />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">{children}</main>
      <Footer isAuthenticated />
    </div>
  );
}
