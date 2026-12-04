import Link from 'next/link';
import { TrendingUp, Clock, LayoutList, Map as MapIcon, RotateCcw } from 'lucide-react';
import { CATEGORY_META, STATUS_META } from '@/lib/constants';
import { FeedSearch } from '@/components/home/FeedSearch';
import { cn } from '@/lib/utils';

export interface FeedQuery {
  sort: string;
  status?: string;
  category?: string;
  q?: string;
  view?: 'grid' | 'map';
}

/** Builds a feed URL, dropping empty params so links stay readable. */
function feedHref(next: FeedQuery) {
  const params = new URLSearchParams();
  if (next.sort && next.sort !== 'newest') params.set('sort', next.sort);
  if (next.status) params.set('status', next.status);
  if (next.category) params.set('category', next.category);
  if (next.q) params.set('q', next.q);
  if (next.view === 'map') params.set('view', 'map');
  const qs = params.toString();
  return `${qs ? `/?${qs}` : '/'}#feed`;
}

const SORTS = [
  { value: 'newest', label: 'Newest', icon: Clock },
  { value: 'most_upvoted', label: 'Most voted', icon: TrendingUp },
];

const STATUSES = ['PENDING', 'VALIDATED', 'IN_PROGRESS', 'RESOLVED'] as const;

function segment(active: boolean) {
  return cn(
    'px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
    active ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-foreground/5'
  );
}

export function FeedFilters({
  query,
  categoryCounts,
}: {
  query: FeedQuery;
  categoryCounts?: Record<string, number>;
}) {
  const hasFilters = Boolean(query.status || query.category || query.q || query.sort !== 'newest');
  const activeView = query.view ?? 'grid';

  return (
    <div className="glass-card p-3.5 sm:p-4 space-y-3">
      {/* Row 1: Search + View Toggle + Sort */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
        <div className="flex-1 min-w-0">
          <FeedSearch
            key={query.q ?? ''}
            initialQuery={query.q}
            sort={query.sort}
            status={query.status}
            category={query.category}
            view={activeView}
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Stream / Map toggle */}
          <div className="flex rounded-xl border border-border overflow-hidden">
            <Link
              href={feedHref({ ...query, view: 'grid' })}
              className={cn(segment(activeView === 'grid'), 'flex items-center gap-1.5')}
            >
              <LayoutList className="w-3.5 h-3.5" />
              Feed
            </Link>
            <Link
              href={feedHref({ ...query, view: 'map' })}
              className={cn(segment(activeView === 'map'), 'flex items-center gap-1.5')}
            >
              <MapIcon className="w-3.5 h-3.5" />
              Map
            </Link>
          </div>

          {/* Sort */}
          <div className="flex rounded-xl border border-border overflow-hidden">
            {SORTS.map(({ value, label, icon: Icon }) => (
              <Link
                key={value}
                href={feedHref({ ...query, sort: value })}
                className={cn(segment(query.sort === value), 'flex items-center gap-1.5')}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </Link>
            ))}
          </div>

          {hasFilters && (
            <Link
              href={feedHref({ sort: 'newest', view: activeView })}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors"
              title="Reset all filters"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </Link>
          )}
        </div>
      </div>

      {/* Row 2: Status pills + single-line horizontal category rail */}
      <div className="flex flex-col gap-2.5 pt-2 border-t border-border/60">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <Link
            href={feedHref({ ...query, status: undefined })}
            className={cn(
              'px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors',
              !query.status
                ? 'bg-foreground/10 text-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-foreground/5'
            )}
          >
            All statuses
          </Link>
          {STATUSES.map((value) => (
            <Link
              key={value}
              href={feedHref({ ...query, status: value })}
              className={cn(
                'px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors',
                query.status === value
                  ? 'bg-primary/15 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-foreground/5'
              )}
            >
              {STATUS_META[value].label}
            </Link>
          ))}
        </div>

        {/* Horizontally scrollable category rail (clean single line, no 3-row clutter) */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <Link
            href={feedHref({ ...query, category: undefined })}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium whitespace-nowrap transition-colors',
              !query.category
                ? 'border-primary/50 bg-primary/15 text-primary'
                : 'border-border text-muted-foreground hover:text-foreground hover:border-primary/30'
            )}
          >
            All categories
          </Link>
          {Object.entries(CATEGORY_META).map(([value, meta]) => {
            const count = categoryCounts?.[value] ?? 0;
            const active = query.category === value;
            return (
              <Link
                key={value}
                href={feedHref({ ...query, category: value })}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium whitespace-nowrap transition-colors',
                  active
                    ? 'border-primary/50 bg-primary/15 text-primary'
                    : 'border-border text-muted-foreground hover:text-foreground hover:border-primary/30'
                )}
                title={meta.hint}
              >
                <span aria-hidden>{meta.icon}</span>
                {meta.label}
                {count > 0 && (
                  <span className="text-[10px] opacity-70 tabular-nums">({count})</span>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
