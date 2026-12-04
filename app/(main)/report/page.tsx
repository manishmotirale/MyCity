import type { Metadata } from 'next';
import { IssueCategory } from '@prisma/client';
import { ReportForm } from '@/components/ReportForm';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';

export const metadata: Metadata = {
  title: 'Report a problem',
  description: 'Describe the problem, drop a pin where it is, and attach a photo.',
};

const VALID_CATEGORIES = Object.values(IssueCategory);

export default async function ReportPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [session, params] = await Promise.all([getServerSession(authOptions), searchParams]);
  if (!session) redirect('/login');

  const initialCategory = VALID_CATEGORIES.includes(params.category as IssueCategory)
    ? params.category
    : '';

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold mb-2">
          Report a <span className="gradient-text">problem</span>
        </h1>
        <p className="text-muted-foreground">
          Three steps: snap a photo (with optional AI description), review details, and pin the
          location.
        </p>
      </div>
      <ReportForm initialCategory={initialCategory} />
    </div>
  );
}
