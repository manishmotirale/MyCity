import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { getSession } from '@/lib/auth';

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar user={session?.user ?? null} />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">{children}</main>
      <Footer isAuthenticated={Boolean(session)} />
    </div>
  );
}
