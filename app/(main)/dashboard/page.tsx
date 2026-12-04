import type { Metadata } from 'next';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { prisma } from '@/lib/prisma';
import { BadgeDisplay } from '@/components/BadgeDisplay';
import { RoleBadge } from '@/components/RoleBadge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { DashboardTabs } from '@/components/dashboard/DashboardTabs';
import { COIN_REASON_LABELS, REDEMPTION_THRESHOLD, getCoinSummary } from '@/lib/coins';
import { cn } from '@/lib/utils';
import {
  Star,
  Coins,
  FileText,
  CheckCircle2,
  ThumbsUp,
  UserCog,
  ShieldCheck,
  Shield,
  MapPin,
  Trophy,
  Gift,
  Sparkles,
  Map as MapIcon,
  CalendarDays,
  Check,
  ArrowUpRight,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'Your personal MyCity dashboard — track reports, votes, badges, and Civic Coins.',
};

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect('/login');

  const [userLookup, coinSummary] = await Promise.all([
    prisma.user
      .findUnique({
        where: { id: session.user.id },
        include: {
          badges: true,
          issues: {
            include: {
              _count: { select: { upvotes: true } },
            },
            orderBy: { createdAt: 'desc' },
          },
          upvotes: {
            orderBy: { createdAt: 'desc' },
            take: 20,
            include: {
              issue: {
                include: {
                  author: { select: { name: true } },
                  _count: { select: { upvotes: true } },
                },
              },
            },
          },
        },
      })
      .then((record) => ({ ok: true as const, user: record }))
      .catch(() => ({ ok: false as const, user: null })),
    getCoinSummary(session.user.id),
  ]);

  if (!userLookup.ok) {
    return (
      <div className="glass-card p-10 text-center max-w-lg mx-auto">
        <p className="font-semibold">Could not load your dashboard</p>
        <p className="text-sm text-muted-foreground mt-1">
          The database is unreachable right now. Check DATABASE_URL and try again.
        </p>
      </div>
    );
  }

  const user = userLookup.user;
  if (!user) redirect('/login');

  const totalUpvotesReceived = user.issues.reduce((sum, i) => sum + i._count.upvotes, 0);
  const resolvedCount = user.issues.filter((i) => i.status === 'RESOLVED').length;
  const pendingCount = user.issues.filter((i) => i.status === 'PENDING').length;
  const validatedCount = user.issues.filter((i) => i.status === 'VALIDATED').length;
  const inProgressCount = user.issues.filter((i) => i.status === 'IN_PROGRESS').length;
  const neighbourVotesCast = user.upvotes.filter((u) => u.issue.authorId !== user.id).length;

  const displayName = user.name ?? session.user.name ?? 'Anonymous Citizen';
  const firstName = displayName.split(' ')[0];
  const displayEmail = user.email ?? session.user.email;
  const displayImage = user.image ?? undefined;
  const coinProgress = Math.min(100, (user.coins / REDEMPTION_THRESHOLD) * 100);
  const resolutionRate =
    user.issues.length > 0 ? Math.round((resolvedCount / user.issues.length) * 100) : null;

  const checklist = [
    {
      label: 'Complete your profile area & bio',
      done: Boolean(user.location && user.bio),
      href: '/profile',
      cta: 'Update profile',
    },
    {
      label: 'File your first issue report (+10 coins)',
      done: user.issues.length >= 1,
      href: '/report',
      cta: 'Report now',
    },
    {
      label: 'Back 10 neighbours’ reports (Community Pillar badge)',
      done: neighbourVotesCast >= 10,
      href: '/#feed',
      cta: `${Math.min(neighbourVotesCast, 10)}/10 votes`,
    },
    {
      label: 'Explore pinned issues on the City Map',
      done: user.issues.length >= 1 && neighbourVotesCast >= 1,
      href: '/?view=map#feed',
      cta: 'Open map',
    },
  ];
  const completedChecklist = checklist.filter((c) => c.done).length;

  const myReports = user.issues.map((issue) => ({
    id: issue.id,
    title: issue.title,
    category: issue.category,
    status: issue.status,
    address: issue.address,
    photoUrl: issue.photoUrl,
    createdAt: issue.createdAt.toISOString(),
    upvotes: issue._count.upvotes,
  }));

  const backedReports = user.upvotes.map((u) => ({
    id: u.issue.id,
    title: u.issue.title,
    category: u.issue.category,
    status: u.issue.status,
    address: u.issue.address,
    photoUrl: u.issue.photoUrl,
    createdAt: u.issue.createdAt.toISOString(),
    upvotes: u.issue._count.upvotes,
    authorName: u.issue.author.name,
  }));

  const recentCoins = coinSummary?.recent.slice(0, 4) ?? [];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* ─── Command Header ───────────────────────────────────────────────── */}
      <section className="glass-card p-6 sm:p-7 relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col lg:flex-row items-center lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
            <Avatar className="w-20 h-20 ring-4 ring-sky-500/20 flex-shrink-0">
              <AvatarImage src={displayImage} alt={displayName} />
              <AvatarFallback className="text-xl">
                {displayName.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Personal Civic Dashboard
              </p>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h1 className="text-2xl sm:text-3xl font-bold">Welcome back, {firstName}</h1>
                <RoleBadge role={user.role} />
              </div>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span>
                  {user.username ? `@${user.username} · ` : ''}
                  {displayEmail}
                </span>
                {user.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-primary" />
                    {user.location}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <CalendarDays className="w-3.5 h-3.5" />
                  Joined {formatDistanceToNow(new Date(user.createdAt), { addSuffix: true })}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Link href="/report">
              <Button size="sm" variant="gradient" className="gap-1.5">
                <Sparkles className="w-4 h-4" />
                Report with AI
              </Button>
            </Link>
            <Link href="/?view=map#feed">
              <Button size="sm" variant="outline" className="gap-1.5">
                <MapIcon className="w-4 h-4" />
                City Map
              </Button>
            </Link>
            <Link href="/profile">
              <Button size="sm" variant="outline" className="gap-1.5">
                <UserCog className="w-4 h-4" />
                Edit Profile
              </Button>
            </Link>
            {(user.role === 'AUTHORITY' || user.role === 'ADMIN') && (
              <Link href="/authority">
                <Button size="sm" variant="warning" className="gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  Queue
                </Button>
              </Link>
            )}
            {user.role === 'ADMIN' && (
              <Link href="/admin">
                <Button size="sm" variant="secondary" className="gap-1.5">
                  <Shield className="w-4 h-4" />
                  Admin
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* ─── KPI Metrics Strip ────────────────────────────────────────────── */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {[
          {
            label: 'Reports filed',
            sub: pendingCount > 0 ? `${pendingCount} awaiting votes` : 'All tracked live',
            value: user.issues.length,
            icon: FileText,
            tone: 'text-primary',
            bg: 'bg-sky-500/10 border-sky-500/20',
          },
          {
            label: 'Resolved',
            sub: resolutionRate !== null ? `${resolutionRate}% fix rate` : 'Verified with proof',
            value: resolvedCount,
            icon: CheckCircle2,
            tone: 'text-emerald-600 dark:text-emerald-400',
            bg: 'bg-emerald-500/10 border-emerald-500/20',
          },
          {
            label: 'Civic Coins',
            sub: `${Math.max(0, REDEMPTION_THRESHOLD - user.coins)} to reward`,
            value: user.coins,
            icon: Coins,
            tone: 'text-amber-600 dark:text-amber-400',
            bg: 'bg-amber-500/10 border-amber-500/20',
          },
          {
            label: 'Votes received',
            sub: `${user.upvotes.length} cast by you`,
            value: totalUpvotesReceived,
            icon: ThumbsUp,
            tone: 'text-sky-600 dark:text-sky-400',
            bg: 'bg-blue-500/10 border-blue-500/20',
          },
          {
            label: 'Reputation',
            sub: `${user.badges.length} badge${user.badges.length === 1 ? '' : 's'} earned`,
            value: user.reputationScore,
            icon: Star,
            tone: 'text-purple-600 dark:text-purple-400',
            bg: 'bg-purple-500/10 border-purple-500/20',
          },
        ].map((stat) => (
          <div key={stat.label} className="glass-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">{stat.label}</span>
              <div className={`w-8 h-8 rounded-lg border flex items-center justify-center ${stat.bg}`}>
                <stat.icon className={`w-4 h-4 ${stat.tone}`} />
              </div>
            </div>
            <div>
              <p className={`text-2xl font-extrabold tabular-nums ${stat.tone}`}>{stat.value}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{stat.sub}</p>
            </div>
          </div>
        ))}
      </section>

      {/* ─── Bento Middle Row: Status + Checklist (LEFT) & Coins Ledger (RIGHT) ─── */}
      <section className="grid lg:grid-cols-12 gap-5">
        {/* Left column */}
        <div className="lg:col-span-7 space-y-5">
          {/* Status pipeline bar */}
          <div className="glass-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Report status pipeline</h2>
              <span className="text-xs text-muted-foreground tabular-nums">
                {user.issues.length} total
              </span>
            </div>

            {user.issues.length > 0 ? (
              <>
                <div className="h-3 w-full rounded-full bg-foreground/5 overflow-hidden flex">
                  {pendingCount > 0 && (
                    <div
                      className="bg-slate-400 h-full"
                      style={{ width: `${(pendingCount / user.issues.length) * 100}%` }}
                      title={`Pending: ${pendingCount}`}
                    />
                  )}
                  {validatedCount > 0 && (
                    <div
                      className="bg-amber-500 h-full"
                      style={{ width: `${(validatedCount / user.issues.length) * 100}%` }}
                      title={`Validated: ${validatedCount}`}
                    />
                  )}
                  {inProgressCount > 0 && (
                    <div
                      className="bg-sky-500 h-full"
                      style={{ width: `${(inProgressCount / user.issues.length) * 100}%` }}
                      title={`In Progress: ${inProgressCount}`}
                    />
                  )}
                  {resolvedCount > 0 && (
                    <div
                      className="bg-emerald-500 h-full"
                      style={{ width: `${(resolvedCount / user.issues.length) * 100}%` }}
                      title={`Resolved: ${resolvedCount}`}
                    />
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  {[
                    { label: 'Pending', count: pendingCount, dot: 'bg-slate-400' },
                    { label: 'Validated', count: validatedCount, dot: 'bg-amber-500' },
                    { label: 'In Progress', count: inProgressCount, dot: 'bg-sky-500' },
                    { label: 'Resolved', count: resolvedCount, dot: 'bg-emerald-500' },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between rounded-lg border border-border/60 bg-foreground/[0.02] px-3 py-2"
                    >
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <span className={`w-2 h-2 rounded-full ${item.dot}`} />
                        {item.label}
                      </span>
                      <span className="font-semibold tabular-nums">{item.count}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-xs text-muted-foreground">
                Once you submit a report, your live pipeline across Pending, Validated, In Progress,
                and Resolved will appear here.
              </p>
            )}
          </div>

          {/* Civic Action Checklist */}
          <div className="glass-card p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">Civic impact checklist</h2>
              <span className="text-xs font-medium text-primary tabular-nums">
                {completedChecklist}/{checklist.length} done
              </span>
            </div>

            <div className="space-y-2">
              {checklist.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-foreground/[0.02] hover:border-primary/35 px-3.5 py-2.5 transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={cn(
                        'w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 border',
                        item.done
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : 'border-foreground/20 text-transparent'
                      )}
                    >
                      <Check className="w-3 h-3" strokeWidth={3} />
                    </span>
                    <span
                      className={cn(
                        'text-xs sm:text-sm truncate',
                        item.done ? 'line-through text-muted-foreground' : 'font-medium'
                      )}
                    >
                      {item.label}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-primary flex items-center gap-1 flex-shrink-0 group-hover:translate-x-0.5 transition-transform">
                    {item.cta}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Coins & Recent Activity */}
        <div className="lg:col-span-5 glass-card p-5 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold flex items-center gap-1.5">
                  <Gift className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  Civic Coins & Rewards
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {user.coins >= REDEMPTION_THRESHOLD
                    ? 'Enough coins saved for a reward!'
                    : `${REDEMPTION_THRESHOLD - user.coins} more coins to your first reward`}
                </p>
              </div>
              <span className="text-sm font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                {user.coins}/{REDEMPTION_THRESHOLD}
              </span>
            </div>

            <div className="h-2.5 rounded-full bg-foreground/5 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-700"
                style={{ width: `${coinProgress}%` }}
              />
            </div>

            {/* Mini Coin Ledger */}
            <div className="pt-3 border-t border-border/60 space-y-2.5">
              <p className="text-xs font-medium text-muted-foreground">Recent coin activity</p>
              {recentCoins.length === 0 ? (
                <p className="text-xs text-muted-foreground py-3">
                  No coin transactions yet. File a report (+10) or upvote a neighbour&apos;s report
                  (+2) to start earning.
                </p>
              ) : (
                <ul className="space-y-2">
                  {recentCoins.map((entry) => (
                    <li
                      key={entry.id}
                      className="flex items-center justify-between gap-3 text-xs rounded-lg bg-foreground/[0.02] border border-border/50 px-3 py-2"
                    >
                      <span className="text-muted-foreground truncate">
                        {COIN_REASON_LABELS[entry.reason]}
                      </span>
                      <span
                        className={cn(
                          'font-semibold tabular-nums flex-shrink-0',
                          entry.amount > 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-red-600 dark:text-red-400'
                        )}
                      >
                        {entry.amount > 0 ? `+${entry.amount}` : entry.amount}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-2 border-t border-border/60">
            <Link href="/profile" className="text-primary font-medium hover:underline">
              Full coin wallet →
            </Link>
            <Link
              href="/leaderboard"
              className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 transition-colors"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-500" />
              City Leaderboard
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Achievements & Badges ────────────────────────────────────────── */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-500 dark:text-amber-400" />
            Achievements & Badges
          </h2>
          <p className="text-xs text-muted-foreground">
            Neighbour votes cast:{' '}
            <span className="font-semibold text-foreground tabular-nums">
              {Math.min(neighbourVotesCast, 10)}/10
            </span>
          </p>
        </div>
        <div className="glass-card p-6">
          <BadgeDisplay badges={user.badges} />
        </div>
      </section>

      {/* ─── My Reports & Backed Reports Tabs ─────────────────────────────── */}
      <DashboardTabs myReports={myReports} backedReports={backedReports} />
    </div>
  );
}
