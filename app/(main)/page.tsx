import { Suspense } from 'react';
import Link from 'next/link';
import { IssueCategory, IssueStatus } from '@prisma/client';
import { Plus, LayoutList } from 'lucide-react';

import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { LandingHero } from '@/components/home/LandingHero';
import { FeedComposer } from '@/components/home/FeedComposer';
import { FeedFilters, type FeedQuery } from '@/components/home/FeedFilters';
import { FeedPostCard } from '@/components/home/FeedPostCard';
import { FeedSidebar } from '@/components/home/FeedSidebar';
import { IssueMapView } from '@/components/home/IssueMapView';
import {
  getAdminSummary,
  getAuthoritySummary,
  getCitizenSummary,
  getFeedSidebarData,
  getPublicStats,
} from '@/lib/home-data';

// Next 16 delivers searchParams as a Promise.
interface PageProps {
  searchParams: Promise<{
    sort?: string;
    status?: string;
    category?: string;
    q?: string;
    view?: string;
  }>;
}

const STATUSES = Object.values(IssueStatus);
const CATEGORIES = Object.values(IssueCategory);

async function IssueFeedContent({ query, userId }: { query: FeedQuery; userId: string }) {
  let issues: Awaited<ReturnType<typeof loadIssues>> = [];
  try {
    issues = await loadIssues(query);
  } catch {
    // Database unreachable — the banner above already explains it.
  }

  if (issues.length === 0) {
    const filtered = Boolean(query.status || query.category || query.q);
    return (
      <div className="glass-card flex flex-col items-center gap-4 py-16 px-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
          <LayoutList className="w-8 h-8 text-muted-foreground" />
        </div>
        <div>
          <p className="text-lg font-semibold text-foreground">No matching reports</p>
          <p className="text-muted-foreground text-sm mt-1">
            {filtered
              ? 'Try widening your filters or clearing the search term.'
              : 'No reports have been filed yet. Be the first to report an issue.'}
          </p>
        </div>
        <Link href="/report">
          <Button className="gap-2 mt-2">
            <Plus className="w-4 h-4" />
            Report a problem
          </Button>
        </Link>
      </div>
    );
  }

  if (query.view === 'map') {
    return (
      <IssueMapView
        issues={issues.map((i) => ({
          id: i.id,
          title: i.title,
          category: i.category,
          status: i.status,
          address: i.address,
          locationLat: i.locationLat,
          locationLng: i.locationLng,
          upvotes: i._count.upvotes,
        }))}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <p className="text-xs text-muted-foreground">
          Showing <span className="font-semibold text-foreground tabular-nums">{issues.length}</span>{' '}
          report{issues.length === 1 ? '' : 's'}
          {query.q ? ` matching "${query.q}"` : ''}
        </p>
      </div>

      <div className="space-y-4">
        {issues.map((issue) => (
          <FeedPostCard key={issue.id} issue={issue} currentUserId={userId} />
        ))}
      </div>
    </div>
  );
}

function loadIssues(query: FeedQuery) {
  const search = query.q?.trim();

  return prisma.issue.findMany({
    where: {
      ...(query.status ? { status: query.status as IssueStatus } : {}),
      ...(query.category ? { category: query.category as IssueCategory } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
              { address: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    },
    include: {
      author: { select: { name: true, image: true, role: true } },
      upvotes: { select: { userId: true } },
      _count: { select: { upvotes: true } },
    },
    orderBy:
      query.sort === 'most_upvoted' ? { upvotes: { _count: 'desc' } } : { createdAt: 'desc' },
    take: 50,
  });
}

export default async function HomePage({ searchParams }: PageProps) {
  const [session, params] = await Promise.all([getSession(), searchParams]);

  const stats = await getPublicStats();

  // Signed-out visitors see ONLY the full MyCity product introduction & homepage —
  // no live user reports or feed until they sign in.
  if (!session) {
    return (
      <div className="space-y-8">
        {stats === null && (
          <div className="flex items-start gap-3 px-5 py-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300">
            <span className="text-xl mt-0.5">⚙️</span>
            <div>
              <p className="font-semibold text-sm">Database not reachable</p>
              <p className="text-xs opacity-80 mt-0.5">
                Check <code className="bg-amber-500/20 px-1 rounded">DATABASE_URL</code> in{' '}
                <code className="bg-amber-500/20 px-1 rounded">.env</code> and confirm your Neon
                project isn&apos;t suspended, then restart the server.
              </p>
            </div>
          </div>
        )}
        <LandingHero stats={stats} />
      </div>
    );
  }

  const role = session.user.role;

  // Ignore unknown values from hand-edited URLs rather than passing them to Prisma.
  const query: FeedQuery = {
    sort: params.sort === 'most_upvoted' ? 'most_upvoted' : 'newest',
    status: STATUSES.includes(params.status as IssueStatus) ? params.status : undefined,
    category: CATEGORIES.includes(params.category as IssueCategory) ? params.category : undefined,
    q: params.q?.trim() || undefined,
    view: params.view === 'map' ? 'map' : 'grid',
  };

  const [citizen, authority, admin, sidebarData] = await Promise.all([
    role === 'CITIZEN' ? getCitizenSummary(session.user.id) : null,
    role === 'AUTHORITY' ? getAuthoritySummary() : null,
    role === 'ADMIN' ? getAdminSummary() : null,
    getFeedSidebarData(),
  ]);

  return (
    <div className="space-y-6">
      {stats === null && (
        <div className="flex items-start gap-3 px-5 py-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300">
          <span className="text-xl mt-0.5">⚙️</span>
          <div>
            <p className="font-semibold text-sm">Database not reachable</p>
            <p className="text-xs opacity-80 mt-0.5">
              Check <code className="bg-amber-500/20 px-1 rounded">DATABASE_URL</code> in{' '}
              <code className="bg-amber-500/20 px-1 rounded">.env</code> and confirm your Neon
              project isn&apos;t suspended, then restart the server.
            </p>
          </div>
        </div>
      )}

      {/* ─── Modern 2-Column Civic Social Stream ────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start">
        {/* Main Feed Stream (LEFT 8 cols) */}
        <section id="feed" className="lg:col-span-8 space-y-5 scroll-mt-20 min-w-0">
          {/* Quick Report Composer */}
          <FeedComposer user={session.user} />

          {/* Clean Compact Feed Toolbar + Horizontal Category Rail */}
          <FeedFilters query={query} categoryCounts={sidebarData?.categoryCounts} />

          {/* Feed Stream or Interactive Map View */}
          <Suspense
            fallback={
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="glass-card h-64 skeleton rounded-2xl" />
                ))}
              </div>
            }
          >
            <IssueFeedContent query={query} userId={session.user.id} />
          </Suspense>
        </section>

        {/* Right Sticky Civic Sidebar (RIGHT 4 cols) */}
        <div className="lg:col-span-4">
          <FeedSidebar
            user={session.user}
            stats={stats}
            citizen={citizen}
            authority={authority}
            admin={admin}
            sidebarData={sidebarData}
          />
        </div>
      </div>
    </div>
  );
}
