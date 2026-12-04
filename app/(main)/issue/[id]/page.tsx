import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  MapPin,
  Clock,
  User,
  ArrowLeft,
  ExternalLink,
  FileText,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { RoleBadge } from '@/components/RoleBadge';
import { UpvoteButton } from '@/components/UpvoteButton';
import { StatusTracker } from '@/components/StatusTracker';
import { BadgeDisplay } from '@/components/BadgeDisplay';
import { IssueLocationMap } from '@/components/IssueLocationMap';
import { IssuePhotoViewer } from '@/components/IssuePhotoViewer';
import { ShareIssueButton } from '@/components/ShareIssueButton';
import { CATEGORY_META, STATUS_META, UPVOTE_THRESHOLD } from '@/lib/constants';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import type { Metadata } from 'next';

// Next 16 delivers params as a Promise.
interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const issue = await prisma.issue
    .findUnique({ where: { id }, select: { title: true, description: true } })
    .catch(() => null);

  if (!issue) return { title: 'Report not found' };
  return {
    title: issue.title,
    description: issue.description.slice(0, 160),
  };
}

export default async function IssueDetailPage({ params }: PageProps) {
  const [session, { id }] = await Promise.all([getSession(), params]);

  const issue = await prisma.issue.findUnique({
    where: { id },
    include: {
      author: {
        select: { name: true, image: true, role: true, badges: true, reputationScore: true },
      },
      upvotes: { select: { userId: true } },
      _count: { select: { upvotes: true } },
    },
  });

  if (!issue) notFound();

  const hasVoted = session ? issue.upvotes.some((u) => u.userId === session.user.id) : false;
  const isOwnIssue = session?.user.id === issue.authorId;
  const categoryMeta = CATEGORY_META[issue.category as keyof typeof CATEGORY_META];
  const statusMeta = STATUS_META[issue.status as keyof typeof STATUS_META];
  const badgeVariant = issue.status.toLowerCase() as BadgeProps['variant'];
  const progressPct = Math.min(100, (issue._count.upvotes / UPVOTE_THRESHOLD) * 100);
  const mapUrl = `https://www.openstreetmap.org/?mlat=${issue.locationLat}&mlon=${issue.locationLng}#map=16/${issue.locationLat}/${issue.locationLng}`;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Top navigation bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to reports
        </Link>
        <div className="flex items-center gap-3">
          {session &&
            ['AUTHORITY', 'ADMIN'].includes(session.user.role) &&
            ['VALIDATED', 'IN_PROGRESS'].includes(issue.status) && (
              <Link
                href="/authority"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-amber-500/30 bg-amber-500/10 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/15 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Manage in Queue
              </Link>
            )}
          <span className="text-xs font-mono text-muted-foreground">
            ID: {issue.id.slice(-8).toUpperCase()}
          </span>
        </div>
      </div>

      {/* ─── Split 2-Column Layout: Description LEFT, Photo & Map RIGHT ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Description, Voting, Timeline, Reporter */}
        <div className="lg:col-span-7 space-y-6">
          {/* Core details & description */}
          <article className="glass-card p-6 sm:p-7 space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border',
                  categoryMeta?.color
                )}
              >
                {categoryMeta?.icon} {categoryMeta?.label}
              </span>
              <Badge variant={badgeVariant} className="text-xs font-semibold">
                {statusMeta?.label}
              </Badge>
            </div>

            <div className="space-y-3">
              <h1 className="text-2xl sm:text-3xl font-bold leading-tight">{issue.title}</h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
                  {issue.address}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 flex-shrink-0" />
                  Reported {formatDistanceToNow(new Date(issue.createdAt), { addSuffix: true })}
                </span>
              </div>
            </div>

            {/* Description block */}
            <div className="space-y-2 pt-2 border-t border-border/60">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-primary" />
                Description
              </h2>
              <p className="text-sm sm:text-base text-foreground/90 leading-relaxed whitespace-pre-line">
                {issue.description}
              </p>
            </div>

            {/* Community validation bar */}
            {issue.status === 'PENDING' && (
              <div className="rounded-xl border border-border/70 bg-foreground/[0.02] p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-muted-foreground">
                    <span className="font-semibold text-foreground tabular-nums">
                      {issue._count.upvotes}
                    </span>{' '}
                    of {UPVOTE_THRESHOLD} neighbourhood votes needed to escalate to the authority
                  </span>
                  <span className="text-primary font-semibold tabular-nums">
                    {Math.round(progressPct)}%
                  </span>
                </div>
                <div className="h-2 bg-foreground/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-sky-500 to-blue-500 rounded-full transition-all duration-700"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}

            {/* Action bar: Upvote + Share */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2.5">
                <UpvoteButton
                  issueId={issue.id}
                  initialCount={issue._count.upvotes}
                  initiallyVoted={hasVoted}
                  isOwnIssue={isOwnIssue}
                />
                <ShareIssueButton title={issue.title} />
              </div>
              {!session && (
                <Link
                  href={`/login?callbackUrl=${encodeURIComponent(`/issue/${issue.id}`)}`}
                  className="text-xs text-muted-foreground hover:text-primary transition-colors"
                >
                  Sign in to upvote →
                </Link>
              )}
            </div>
          </article>

          {/* Resolution Progress Timeline */}
          <section className="glass-card p-6 space-y-4">
            <h2 className="text-base font-semibold">Resolution progress</h2>
            <StatusTracker status={issue.status} />

            {issue.status === 'RESOLVED' && issue.proofPhotoUrl && (
              <div className="pt-4 border-t border-border/60 space-y-3">
                <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Verified Proof of Resolution
                </p>
                <IssuePhotoViewer
                  src={issue.proofPhotoUrl}
                  alt={`Resolution proof for ${issue.title}`}
                  caption="After repair"
                  heightClass="h-56"
                />
              </div>
            )}
          </section>

          {/* Reporter Card */}
          <section className="glass-card p-6 space-y-4">
            <h2 className="text-base font-semibold">Filed by</h2>
            <div className="flex items-center gap-4">
              <div className="relative w-12 h-12 rounded-full overflow-hidden bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center flex-shrink-0">
                {issue.author.image ? (
                  <Image
                    src={issue.author.image}
                    alt={issue.author.name ?? ''}
                    fill
                    className="object-cover"
                    sizes="48px"
                  />
                ) : (
                  <User className="w-6 h-6 text-white" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-sm">{issue.author.name ?? 'Anonymous Citizen'}</p>
                  <RoleBadge role={issue.author.role} />
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                  {issue.author.reputationScore} reputation
                </p>
              </div>
            </div>
            {issue.author.badges.length > 0 && (
              <BadgeDisplay badges={issue.author.badges} compact />
            )}
          </section>
        </div>

        {/* RIGHT COLUMN: Sticky Issue Photo + Embedded Location Map */}
        <aside className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          {/* Evidence Photo */}
          <div className="glass-card p-3 space-y-2">
            <IssuePhotoViewer
              src={issue.photoUrl}
              alt={issue.title}
              caption="Submitted photo"
              badge={
                <Badge
                  variant={badgeVariant}
                  className="backdrop-blur-md shadow-sm bg-background/85 dark:bg-slate-950/80"
                >
                  {statusMeta?.label}
                </Badge>
              }
            />
          </div>

          {/* Embedded Interactive Map */}
          <div className="glass-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-primary" />
                Pinned location
              </h2>
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                Open in OSM
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <IssueLocationMap
              issue={{
                id: issue.id,
                title: issue.title,
                category: issue.category,
                status: issue.status,
                address: issue.address,
                locationLat: issue.locationLat,
                locationLng: issue.locationLng,
                upvotes: issue._count.upvotes,
              }}
            />
            <p className="text-xs text-muted-foreground leading-snug">{issue.address}</p>
            <p className="text-[11px] text-muted-foreground font-mono">
              {Math.abs(issue.locationLat).toFixed(5)}°{issue.locationLat >= 0 ? 'N' : 'S'},{' '}
              {Math.abs(issue.locationLng).toFixed(5)}°{issue.locationLng >= 0 ? 'E' : 'W'}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
