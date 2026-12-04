import Link from 'next/link';
import Image from 'next/image';
import {
  LayoutDashboard,
  ShieldCheck,
  Shield,
  Coins,
  Trophy,
  Flame,
  TrendingUp,
  User as UserIcon,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { RoleBadge } from '@/components/RoleBadge';
import { CATEGORY_META, UPVOTE_THRESHOLD } from '@/lib/constants';
import type {
  AdminSummary,
  AuthoritySummary,
  CitizenSummary,
  FeedSidebarData,
  PublicStats,
} from '@/lib/home-data';

interface FeedSidebarProps {
  user: {
    name?: string | null;
    image?: string | null;
    role: string;
  };
  stats: PublicStats | null;
  citizen: CitizenSummary | null;
  authority: AuthoritySummary | null;
  admin: AdminSummary | null;
  sidebarData: FeedSidebarData | null;
}

export function FeedSidebar({
  user,
  stats,
  citizen,
  authority,
  admin,
  sidebarData,
}: FeedSidebarProps) {
  const displayName = user.name ?? 'Citizen';
  const firstName = displayName.split(' ')[0];
  const fixRate = stats && stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0;

  return (
    <aside className="space-y-5 lg:sticky lg:top-24">
      {/* ─── Card 1: Personal Role Pulse ───────────────────────────────── */}
      <div className="glass-card p-5 space-y-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-11 w-11 ring-2 ring-primary/20 flex-shrink-0">
            <AvatarImage src={user.image ?? undefined} alt={displayName} />
            <AvatarFallback className="text-sm">
              {displayName.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <p className="font-bold text-sm truncate">Hi, {firstName}</p>
              <RoleBadge role={user.role} />
            </div>
            <p className="text-xs text-muted-foreground truncate mt-0.5">
              {user.role === 'AUTHORITY'
                ? `${authority?.awaitingAction ?? 0} validated awaiting action`
                : user.role === 'ADMIN'
                ? `${admin?.users ?? 0} users · ${admin?.authorities ?? 0} authorities`
                : 'Your civic activity summary'}
            </p>
          </div>
        </div>

        {/* 3 Role-Aware Mini Metrics */}
        {user.role === 'CITIZEN' && (
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-border/60 bg-foreground/[0.02] py-2.5 px-2">
              <p className="text-base font-bold text-primary tabular-nums">{citizen?.filed ?? 0}</p>
              <p className="text-[11px] text-muted-foreground">Filed</p>
            </div>
            <div className="rounded-xl border border-border/60 bg-foreground/[0.02] py-2.5 px-2">
              <p className="text-base font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                {citizen?.coins ?? 0}
              </p>
              <p className="text-[11px] text-muted-foreground">Coins</p>
            </div>
            <div className="rounded-xl border border-border/60 bg-foreground/[0.02] py-2.5 px-2">
              <p className="text-base font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {citizen?.badges ?? 0}
              </p>
              <p className="text-[11px] text-muted-foreground">Badges</p>
            </div>
          </div>
        )}

        {user.role === 'AUTHORITY' && (
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-border/60 bg-foreground/[0.02] py-2.5 px-2">
              <p className="text-base font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                {authority?.awaitingAction ?? 0}
              </p>
              <p className="text-[11px] text-muted-foreground">Waiting</p>
            </div>
            <div className="rounded-xl border border-border/60 bg-foreground/[0.02] py-2.5 px-2">
              <p className="text-base font-bold text-primary tabular-nums">
                {authority?.inProgress ?? 0}
              </p>
              <p className="text-[11px] text-muted-foreground">Active</p>
            </div>
            <div className="rounded-xl border border-border/60 bg-foreground/[0.02] py-2.5 px-2">
              <p className="text-base font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {authority?.closed ?? 0}
              </p>
              <p className="text-[11px] text-muted-foreground">Closed</p>
            </div>
          </div>
        )}

        {user.role === 'ADMIN' && (
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-border/60 bg-foreground/[0.02] py-2.5 px-2">
              <p className="text-base font-bold text-primary tabular-nums">{admin?.users ?? 0}</p>
              <p className="text-[11px] text-muted-foreground">Users</p>
            </div>
            <div className="rounded-xl border border-border/60 bg-foreground/[0.02] py-2.5 px-2">
              <p className="text-base font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                {admin?.authorities ?? 0}
              </p>
              <p className="text-[11px] text-muted-foreground">Staff</p>
            </div>
            <div className="rounded-xl border border-border/60 bg-foreground/[0.02] py-2.5 px-2">
              <p className="text-base font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {fixRate}%
              </p>
              <p className="text-[11px] text-muted-foreground">Fixed</p>
            </div>
          </div>
        )}

        {/* Role Action Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <Link href="/dashboard">
            <Button variant="outline" size="sm" className="w-full gap-1.5 text-xs">
              <LayoutDashboard className="w-3.5 h-3.5" />
              Dashboard
            </Button>
          </Link>
          {user.role === 'AUTHORITY' ? (
            <Link href="/authority">
              <Button variant="warning" size="sm" className="w-full gap-1.5 text-xs">
                <ShieldCheck className="w-3.5 h-3.5" />
                Open Queue
              </Button>
            </Link>
          ) : user.role === 'ADMIN' ? (
            <Link href="/admin">
              <Button variant="secondary" size="sm" className="w-full gap-1.5 text-xs">
                <Shield className="w-3.5 h-3.5" />
                Admin
              </Button>
            </Link>
          ) : (
            <Link href="/report">
              <Button variant="gradient" size="sm" className="w-full gap-1.5 text-xs">
                <Sparkles className="w-3.5 h-3.5" />
                New Report
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* ─── Card 2: City Pulse ────────────────────────────────────────── */}
      {stats && (
        <div className="glass-card p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-primary" />
              City Pulse
            </h2>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {fixRate}% fixed
            </span>
          </div>

          <div className="h-1.5 rounded-full bg-foreground/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all duration-700"
              style={{ width: `${fixRate}%` }}
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="flex items-center justify-between rounded-lg border border-border/50 bg-foreground/[0.02] px-3 py-2">
              <span className="text-muted-foreground">Total</span>
              <span className="font-bold tabular-nums">{stats.total}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border/50 bg-foreground/[0.02] px-3 py-2">
              <span className="text-muted-foreground">Pending</span>
              <span className="font-bold tabular-nums text-amber-600 dark:text-amber-400">
                {stats.pending}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border/50 bg-foreground/[0.02] px-3 py-2">
              <span className="text-muted-foreground">In Progress</span>
              <span className="font-bold tabular-nums text-primary">{stats.inProgress}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border/50 bg-foreground/[0.02] px-3 py-2">
              <span className="text-muted-foreground">Resolved</span>
              <span className="font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                {stats.resolved}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ─── Card 3: Needs Votes to Escalate ───────────────────────────── */}
      {sidebarData && sidebarData.needsVotes.length > 0 && (
        <div className="glass-card p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-amber-500" />
              Needs neighbourhood votes
            </h2>
          </div>

          <div className="space-y-2.5">
            {sidebarData.needsVotes.map((item) => {
              const cat = CATEGORY_META[item.category as keyof typeof CATEGORY_META];
              const pct = Math.min(100, (item.upvotes / UPVOTE_THRESHOLD) * 100);
              return (
                <Link
                  key={item.id}
                  href={`/issue/${item.id}`}
                  className="block rounded-xl border border-border/60 bg-foreground/[0.02] hover:border-primary/35 p-3 space-y-2 transition-colors group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold line-clamp-1 group-hover:text-primary transition-colors">
                      {cat?.icon} {item.title}
                    </p>
                    <span className="text-[11px] font-bold text-primary tabular-nums flex-shrink-0">
                      {item.upvotes}/{UPVOTE_THRESHOLD}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-foreground/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-500 to-sky-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* ─── Card 4: Top Contributors ──────────────────────────────────── */}
      <div className="glass-card p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-amber-500" />
            Top contributors
          </h2>
          <Link
            href="/leaderboard"
            className="text-xs font-medium text-primary hover:underline inline-flex items-center gap-0.5"
          >
            All <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {sidebarData && sidebarData.topContributors.length > 0 ? (
          <div className="space-y-2.5">
            {sidebarData.topContributors.map((person, idx) => (
              <div key={person.id} className="flex items-center gap-2.5">
                <span className="w-5 text-xs font-bold text-muted-foreground tabular-nums">
                  #{idx + 1}
                </span>
                <div className="relative w-7 h-7 rounded-full overflow-hidden bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center flex-shrink-0">
                  {person.image ? (
                    <Image src={person.image} alt="" fill className="object-cover" sizes="28px" />
                  ) : (
                    <UserIcon className="w-3.5 h-3.5 text-white" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium truncate">{person.name ?? 'Citizen'}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {person.reports} report{person.reports === 1 ? '' : 's'}
                  </p>
                </div>
                <span className="text-xs font-bold text-amber-600 dark:text-amber-400 tabular-nums flex items-center gap-1">
                  <Coins className="w-3 h-3" />
                  {person.coins}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            File a report or back your neighbours to be the first on the leaderboard!
          </p>
        )}
      </div>
    </aside>
  );
}
