'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import { Clock, ChevronUp, MapPin, Plus, FileText, ThumbsUp, Search, X } from 'lucide-react';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StatusTracker } from '@/components/StatusTracker';
import { CATEGORY_META, STATUS_META } from '@/lib/constants';
import { cn } from '@/lib/utils';

export interface DashboardIssueItem {
  id: string;
  title: string;
  category: string;
  status: string;
  address: string;
  photoUrl: string;
  createdAt: string;
  upvotes: number;
  authorName?: string | null;
}

const STATUS_FILTERS = ['ALL', 'PENDING', 'VALIDATED', 'IN_PROGRESS', 'RESOLVED'] as const;
type StatusFilter = (typeof STATUS_FILTERS)[number];

export function DashboardTabs({
  myReports,
  backedReports,
}: {
  myReports: DashboardIssueItem[];
  backedReports: DashboardIssueItem[];
}) {
  const [tab, setTab] = useState<'mine' | 'backed'>('mine');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [search, setSearch] = useState('');

  const q = search.trim().toLowerCase();
  const matchesQuery = (issue: DashboardIssueItem) =>
    !q ||
    issue.title.toLowerCase().includes(q) ||
    issue.address.toLowerCase().includes(q) ||
    (CATEGORY_META[issue.category as keyof typeof CATEGORY_META]?.label.toLowerCase().includes(q) ??
      false);

  const filteredReports = myReports.filter(
    (issue) => (statusFilter === 'ALL' || issue.status === statusFilter) && matchesQuery(issue)
  );
  const filteredBacked = backedReports.filter(matchesQuery);

  const countByStatus = (status: StatusFilter) =>
    status === 'ALL'
      ? myReports.length
      : myReports.filter((i) => i.status === status).length;

  return (
    <section className="space-y-5">
      {/* Top tab switcher + search + action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-border p-1 bg-foreground/[0.02] self-start">
          <button
            type="button"
            onClick={() => setTab('mine')}
            className={cn(
              'inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
              tab === 'mine'
                ? 'bg-primary/15 text-primary shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <FileText className="w-4 h-4" />
            My Reports
            <span className="text-xs px-1.5 py-0.5 rounded-full bg-foreground/10 tabular-nums">
              {myReports.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTab('backed')}
            className={cn(
              'inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
              tab === 'backed'
                ? 'bg-primary/15 text-primary shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <ThumbsUp className="w-4 h-4" />
            Reports I Backed
            <span className="text-xs px-1.5 py-0.5 rounded-full bg-foreground/10 tabular-nums">
              {backedReports.length}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:flex-initial sm:w-60">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter reports..."
              aria-label="Filter dashboard reports"
              className="h-9 pl-8 pr-8 text-xs rounded-xl"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear filter"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <Link href="/report">
            <Button size="sm" className="gap-2 h-9" id="dashboard-report-btn">
              <Plus className="w-3.5 h-3.5" />
              New report
            </Button>
          </Link>
        </div>
      </div>

      {/* Tab 1: My Reports */}
      {tab === 'mine' && (
        <div className="space-y-4">
          {myReports.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {STATUS_FILTERS.map((s) => {
                const active = statusFilter === s;
                const label = s === 'ALL' ? 'All' : STATUS_META[s].label;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatusFilter(s)}
                    className={cn(
                      'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors',
                      active
                        ? 'border-primary/50 bg-primary/15 text-primary'
                        : 'border-border text-muted-foreground hover:text-foreground hover:border-primary/30'
                    )}
                  >
                    {label}
                    <span className="opacity-70 tabular-nums">{countByStatus(s)}</span>
                  </button>
                );
              })}
            </div>
          )}

          {myReports.length === 0 ? (
            <div className="glass-card p-10 text-center space-y-4">
              <p className="text-muted-foreground text-sm">
                You have not filed any reports yet. Spotted a pothole, water leak, or broken
                streetlight on your street?
              </p>
              <Link href="/report">
                <Button className="gap-2">
                  <Plus className="w-4 h-4" />
                  File your first report
                </Button>
              </Link>
            </div>
          ) : filteredReports.length === 0 ? (
            <div className="glass-card p-10 text-center">
              <p className="text-sm text-muted-foreground">
                No reports with status{' '}
                <span className="font-medium text-foreground">
                  {statusFilter === 'ALL' ? 'All' : STATUS_META[statusFilter].label}
                </span>
                .
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredReports.map((issue) => {
                const categoryMeta = CATEGORY_META[issue.category as keyof typeof CATEGORY_META];
                const statusMeta = STATUS_META[issue.status as keyof typeof STATUS_META];
                const badgeVariant = issue.status.toLowerCase() as BadgeProps['variant'];

                return (
                  <Link key={issue.id} href={`/issue/${issue.id}`} className="block">
                    <div className="glass-hover p-5 space-y-4">
                      <div className="flex items-start gap-4">
                        <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden flex-shrink-0 border border-foreground/10">
                          <Image
                            src={issue.photoUrl}
                            alt={issue.title}
                            fill
                            className="object-cover"
                            sizes="80px"
                          />
                        </div>
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-semibold text-sm sm:text-base line-clamp-1">
                              {issue.title}
                            </h3>
                            <Badge variant={badgeVariant} className="flex-shrink-0 text-xs">
                              {statusMeta?.label}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground flex items-center gap-1.5 line-clamp-1">
                            <MapPin className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                            <span className="truncate">{issue.address}</span>
                          </p>
                          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground pt-0.5">
                            <span
                              className={cn(
                                'inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs',
                                categoryMeta?.color
                              )}
                            >
                              {categoryMeta?.icon} {categoryMeta?.label}
                            </span>
                            <span className="flex items-center gap-1 tabular-nums">
                              <ChevronUp className="w-3 h-3" /> {issue.upvotes} vote
                              {issue.upvotes === 1 ? '' : 's'}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />{' '}
                              {formatDistanceToNow(new Date(issue.createdAt), { addSuffix: true })}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Shipping-style 4-step tracker */}
                      <StatusTracker status={issue.status} />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Reports I Backed */}
      {tab === 'backed' && (
        <div>
          {backedReports.length === 0 ? (
            <div className="glass-card p-10 text-center space-y-3">
              <p className="text-sm text-muted-foreground">
                You haven&apos;t upvoted any neighbours&apos; reports yet. Backing issues helps
                push them to the local authority and earns you Civic Coins.
              </p>
              <Link href="/#feed">
                <Button variant="outline" size="sm">
                  Browse community feed
                </Button>
              </Link>
            </div>
          ) : filteredBacked.length === 0 ? (
            <div className="glass-card p-10 text-center">
              <p className="text-sm text-muted-foreground">
                No backed reports match &ldquo;{search}&rdquo;.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredBacked.map((issue) => {
                const categoryMeta = CATEGORY_META[issue.category as keyof typeof CATEGORY_META];
                const statusMeta = STATUS_META[issue.status as keyof typeof STATUS_META];
                const badgeVariant = issue.status.toLowerCase() as BadgeProps['variant'];

                return (
                  <Link key={issue.id} href={`/issue/${issue.id}`} className="block">
                    <div className="glass-hover p-4 flex items-start gap-3.5 h-full">
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border border-foreground/10">
                        <Image
                          src={issue.photoUrl}
                          alt={issue.title}
                          fill
                          className="object-cover"
                          sizes="64px"
                        />
                      </div>
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-semibold text-sm line-clamp-1">{issue.title}</h3>
                          <Badge variant={badgeVariant} className="flex-shrink-0 text-[11px]">
                            {statusMeta?.label}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground truncate flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-primary flex-shrink-0" />
                          <span className="truncate">{issue.address}</span>
                        </p>
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
                          <span>
                            {categoryMeta?.icon} {categoryMeta?.label}
                          </span>
                          <span>·</span>
                          <span className="tabular-nums">▲ {issue.upvotes}</span>
                          {issue.authorName && (
                            <>
                              <span>·</span>
                              <span className="truncate">by {issue.authorName}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
