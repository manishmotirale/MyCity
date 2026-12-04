import Link from 'next/link';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import {
  MapPin,
  User,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Clock,
} from 'lucide-react';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { RoleBadge } from '@/components/RoleBadge';
import { UpvoteButton } from '@/components/UpvoteButton';
import { FeedShareButton } from '@/components/home/FeedShareButton';
import { CATEGORY_META, STATUS_META, UPVOTE_THRESHOLD } from '@/lib/constants';
import { cn } from '@/lib/utils';

export interface FeedPostIssue {
  id: string;
  title: string;
  description: string;
  category: string;
  address: string;
  locationLat: number;
  locationLng: number;
  photoUrl: string;
  proofPhotoUrl?: string | null;
  status: string;
  authorId: string;
  createdAt: Date | string;
  author: { name: string | null; image: string | null; role?: string | null };
  _count: { upvotes: number };
  upvotes: { userId: string }[];
}

export function FeedPostCard({
  issue,
  currentUserId,
}: {
  issue: FeedPostIssue;
  currentUserId: string;
}) {
  const categoryMeta = CATEGORY_META[issue.category as keyof typeof CATEGORY_META];
  const statusMeta = STATUS_META[issue.status as keyof typeof STATUS_META];
  const badgeVariant = issue.status.toLowerCase() as BadgeProps['variant'];
  const hasVoted = issue.upvotes.some((u) => u.userId === currentUserId);
  const isOwnIssue = issue.authorId === currentUserId;
  const progressPct = Math.min(100, (issue._count.upvotes / UPVOTE_THRESHOLD) * 100);
  const osmUrl = `https://www.openstreetmap.org/?mlat=${issue.locationLat}&mlon=${issue.locationLng}#map=16/${issue.locationLat}/${issue.locationLng}`;

  return (
    <article className="glass-card p-5 sm:p-6 hover:border-primary/35 transition-all duration-300 space-y-4 animate-fade-in">
      {/* ─── Header: Author + Category + Status ────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative w-9 h-9 rounded-full overflow-hidden bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center flex-shrink-0 ring-2 ring-primary/10">
            {issue.author.image ? (
              <Image
                src={issue.author.image}
                alt={issue.author.name ?? 'User'}
                fill
                className="object-cover"
                sizes="36px"
              />
            ) : (
              <User className="w-4 h-4 text-white" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-semibold truncate">
                {issue.author.name ?? 'Anonymous Citizen'}
              </p>
              {issue.author.role && issue.author.role !== 'CITIZEN' && (
                <RoleBadge role={issue.author.role} showLabel={false} className="px-1 py-0" />
              )}
            </div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatDistanceToNow(new Date(issue.createdAt), { addSuffix: true })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <span
            className={cn(
              'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border',
              categoryMeta?.color
            )}
          >
            <span aria-hidden>{categoryMeta?.icon}</span>
            {categoryMeta?.label}
          </span>
          <Badge variant={badgeVariant} className="text-xs font-semibold">
            {statusMeta?.label ?? issue.status}
          </Badge>
        </div>
      </div>

      {/* ─── Split Body: Description LEFT, Evidence Photo RIGHT ────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
        <div className="sm:col-span-7 space-y-3 min-w-0">
          <Link href={`/issue/${issue.id}`} className="group block space-y-1.5">
            <h3 className="text-lg font-bold leading-snug text-foreground group-hover:text-primary transition-colors line-clamp-2">
              {issue.title}
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
              {issue.description}
            </p>
          </Link>

          {/* Address pill */}
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="w-3.5 h-3.5 text-primary flex-shrink-0" />
            <span className="line-clamp-1">{issue.address}</span>
          </div>

          {/* Pending escalation meter OR Resolved proof badge */}
          {issue.status === 'PENDING' && (
            <div className="rounded-xl border border-border/70 bg-foreground/[0.02] px-3.5 py-2.5 space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-muted-foreground">
                  <span className="font-semibold text-foreground tabular-nums">
                    {issue._count.upvotes}
                  </span>{' '}
                  of {UPVOTE_THRESHOLD} votes to escalate to authority
                </span>
                <span className="font-semibold text-primary tabular-nums">
                  {Math.round(progressPct)}%
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-foreground/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-500 to-blue-500 transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}

          {issue.status === 'RESOLVED' && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {issue.proofPhotoUrl ? 'Resolved with photo proof' : 'Marked resolved'}
            </div>
          )}
        </div>

        {/* Right photo */}
        <Link
          href={`/issue/${issue.id}`}
          className="sm:col-span-5 group relative block w-full aspect-[4/3] rounded-xl overflow-hidden border border-foreground/10 bg-muted"
        >
          <Image
            src={issue.photoUrl}
            alt={issue.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, 320px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        </Link>
      </div>

      {/* ─── Action Footer ─────────────────────────────────────────────── */}
      <div className="pt-3 border-t border-border/60 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <UpvoteButton
            issueId={issue.id}
            initialCount={issue._count.upvotes}
            initiallyVoted={hasVoted}
            isOwnIssue={isOwnIssue}
            compact
          />
          <FeedShareButton issueId={issue.id} title={issue.title} />
          <a
            href={osmUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors"
            title="View pinned location on OpenStreetMap"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Map pin</span>
          </a>
        </div>

        <Link
          href={`/issue/${issue.id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:opacity-80 transition-opacity"
        >
          View full report
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </article>
  );
}
