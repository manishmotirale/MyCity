import Link from 'next/link';
import {
  Camera,
  ThumbsUp,
  Wrench,
  LogIn,
  UserPlus,
  MapPin,
  ShieldCheck,
  Shield,
  Users,
  CheckCircle2,
  Coins,
  Trophy,
  ArrowRight,
  Sparkles,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BadgeMedal } from '@/components/BadgeMedal';
import { BADGE_META, BADGE_ORDER, CATEGORY_META, UPVOTE_THRESHOLD } from '@/lib/constants';
import { COIN_REWARDS } from '@/lib/coins';
import type { PublicStats } from '@/lib/home-data';

const WORKFLOW_STEPS = [
  {
    step: '01',
    icon: Camera,
    title: 'Snap & Pin the Spot',
    body: 'Photograph a pothole, broken streetlight, water leak, or garbage pile and drop an exact GPS pin on the map.',
    tone: 'text-primary bg-sky-500/10 border-sky-500/20',
  },
  {
    step: '02',
    icon: ThumbsUp,
    title: 'Neighbours Back It',
    body: `Once ${UPVOTE_THRESHOLD} neighbours upvote a report, it automatically escalates from pending to verified priority.`,
    tone: 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20',
  },
  {
    step: '03',
    icon: Wrench,
    title: 'Authorities Prove the Fix',
    body: 'Municipal teams claim validated reports, update progress live, and must upload a photo of the completed repair to close it.',
    tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  },
  {
    step: '04',
    icon: Coins,
    title: 'Earn Coins & Badges',
    body: 'Collect Civic Coins, unlock hexagonal achievement medals, and climb the city leaderboard for improving your area.',
    tone: 'text-purple-600 dark:text-purple-400 bg-purple-500/10 border-purple-500/20',
  },
];

const ROLES = [
  {
    title: 'For Citizens',
    subtitle: 'Report, vote & track live',
    icon: Users,
    accent: 'from-sky-500 to-blue-600',
    points: [
      'Guided 3-step issue reporting with GPS & OpenStreetMap',
      'Upvote local problems that affect your street',
      'Track every report from Submitted to Resolved like a parcel',
      'Earn Civic Coins, reputation & animated badges',
    ],
  },
  {
    title: 'For Authorities',
    subtitle: 'Prioritized resolution queue',
    icon: ShieldCheck,
    accent: 'from-amber-500 to-orange-600',
    points: [
      'Dedicated queue filtered to community-validated issues',
      'One-click transition from Validated to In Progress',
      'Mandatory proof-of-work photo before marking resolved',
      'Real-time visibility into average resolution speed',
    ],
  },
  {
    title: 'For City Admins',
    subtitle: 'Platform-wide oversight',
    icon: Shield,
    accent: 'from-purple-500 to-indigo-600',
    points: [
      'Live analytics by issue status and problem category',
      'Track overall city fix rate and turnaround time',
      'Monitor citizen, authority, and admin accounts',
      'Spot backlogs before neighbourhoods get ignored',
    ],
  },
];

const LIFECYCLE_PREVIEW = [
  { label: 'Submitted with GPS + photo', status: 'Done', tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 border-emerald-500/30' },
  { label: `Community validated (${UPVOTE_THRESHOLD}/${UPVOTE_THRESHOLD} votes)`, status: 'Verified', tone: 'text-amber-700 dark:text-amber-300 bg-amber-500/15 border-amber-500/30' },
  { label: 'Municipal team dispatched', status: 'Active', tone: 'text-sky-700 dark:text-sky-300 bg-sky-500/15 border-sky-500/30' },
  { label: 'Before & after proof published', status: `+${COIN_REWARDS.REPORT_RESOLVED} coins`, tone: 'text-purple-700 dark:text-purple-300 bg-purple-500/15 border-purple-500/30' },
];

export function LandingHero({ stats }: { stats: PublicStats | null }) {
  const fixRate =
    stats && stats.total > 0 ? `${Math.round((stats.resolved / stats.total) * 100)}%` : '100% proof';

  return (
    <div className="space-y-20 pb-8">
      {/* ─── Hero Section ─────────────────────────────────────────────────── */}
      <section className="relative pt-6 sm:pt-12">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-500/30 to-transparent -z-10" />

        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left column — Value proposition */}
          <div className="lg:col-span-7 text-center lg:text-left space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/20 text-primary text-xs font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
              Civic-tech platform · {UPVOTE_THRESHOLD} votes escalates any issue
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.08]">
              Turn local problems into{' '}
              <span className="gradient-text">verified fixes.</span>
            </h1>

            <p className="text-muted-foreground text-base sm:text-lg max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              MyCity connects citizens, municipal authorities, and city administrators in one
              transparent workspace. Report street issues with a photo and GPS pin, let your
              neighbourhood prioritize what matters, and follow every repair until proof is uploaded.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1">
              <Link href="/register" className="w-full sm:w-auto">
                <Button size="lg" variant="gradient" className="gap-2 w-full sm:w-auto" id="hero-signup-btn">
                  <UserPlus className="w-5 h-5" />
                  Get started free
                </Button>
              </Link>
              <Link href="/login" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="gap-2 w-full sm:w-auto" id="hero-signin-btn">
                  <LogIn className="w-5 h-5" />
                  Sign in to view reports
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs text-muted-foreground pt-1">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Free for citizens
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-primary" />
                OpenStreetMap geotagging
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                Photo-verified resolutions
              </span>
            </div>
          </div>

          {/* Right column — Interactive visual workflow card */}
          <div className="lg:col-span-5">
            <div className="glass-card p-6 space-y-5 relative overflow-hidden">
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-sky-500/15 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

              <div className="flex items-center justify-between gap-2 relative">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-md shadow-sky-500/25">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Transparent Issue Lifecycle</p>
                    <p className="text-xs text-muted-foreground">Every stage tracked in real time</p>
                  </div>
                </div>
                <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                  Live flow
                </span>
              </div>

              <div className="space-y-2.5 relative">
                {LIFECYCLE_PREVIEW.map((item, idx) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-background/60 dark:bg-foreground/[0.03] px-3.5 py-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 h-6 rounded-full bg-primary/15 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 font-mono">
                        {idx + 1}
                      </span>
                      <span className="text-xs sm:text-sm font-medium truncate">{item.label}</span>
                    </div>
                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border flex-shrink-0 ${item.tone}`}>
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-border/60 text-xs text-muted-foreground relative">
                <span>Sign in to access live neighbourhood reports</span>
                <Link href="/login" className="text-primary font-medium inline-flex items-center gap-1 hover:underline">
                  Sign in <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Platform Snapshot Metrics ────────────────────────────────────── */}
      <section className="glass-card p-6 sm:p-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {[
            {
              label: 'Issues tracked',
              value: stats ? stats.total : '—',
              tone: 'text-primary',
            },
            {
              label: 'Verified fixes',
              value: stats ? stats.resolved : '—',
              tone: 'text-emerald-600 dark:text-emerald-400',
            },
            {
              label: 'Community members',
              value: stats ? stats.citizens : '—',
              tone: 'text-amber-600 dark:text-amber-400',
            },
            {
              label: 'Accountability',
              value: fixRate,
              tone: 'text-purple-600 dark:text-purple-400',
            },
          ].map((item) => (
            <div key={item.label} className="space-y-1">
              <p className={`text-2xl sm:text-3xl font-extrabold tabular-nums ${item.tone}`}>
                {item.value}
              </p>
              <p className="text-xs sm:text-sm text-muted-foreground">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── How It Works ─────────────────────────────────────────────────── */}
      <section id="how-it-works" className="scroll-mt-24 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            How MyCity works
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold">
            From street photo to verified repair in four steps
          </h2>
          <p className="text-sm text-muted-foreground">
            No black-box complaint forms. Every report stays visible to your community until an
            authority uploads proof that the problem is fixed.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {WORKFLOW_STEPS.map((item) => (
            <div key={item.title} className="glass-card p-6 relative overflow-hidden">
              <span className="absolute top-4 right-5 text-3xl font-extrabold font-mono text-foreground/[0.06] select-none">
                {item.step}
              </span>
              <div
                className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-4 ${item.tone}`}
              >
                <item.icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-base mb-2">{item.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Everything About Our App: Role Ecosystem ─────────────────────── */}
      <section id="features" className="scroll-mt-24 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            Built for the whole city
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold">
            One platform, tailored workspaces for every role
          </h2>
          <p className="text-sm text-muted-foreground">
            Sign in to unlock your dedicated workspace — whether you are reporting neighbourhood
            issues, resolving validated work orders, or monitoring city-wide performance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ROLES.map((role) => (
            <div key={role.title} className="glass-card p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-11 h-11 rounded-xl bg-gradient-to-br ${role.accent} flex items-center justify-center shadow-lg`}
                  >
                    <role.icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-base">{role.title}</h3>
                    <p className="text-xs text-muted-foreground">{role.subtitle}</p>
                  </div>
                </div>

                <ul className="space-y-2.5">
                  {role.points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                      <span className="w-4 h-4 rounded-full bg-primary/15 text-primary flex items-center justify-center mt-0.5 flex-shrink-0">
                        <Check className="w-2.5 h-2.5" strokeWidth={3} />
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Supported Issue Categories ───────────────────────────────────── */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            12 Civic Categories
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold">Everything you can report</h2>
          <p className="text-sm text-muted-foreground">
            Structured categories help municipal departments route and prioritize fixes faster.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {Object.entries(CATEGORY_META).map(([key, meta]) => (
            <div
              key={key}
              className="glass-card p-4 flex items-start gap-3 hover:border-primary/30 transition-colors"
            >
              <span className="text-2xl leading-none mt-0.5" aria-hidden>
                {meta.icon}
              </span>
              <div className="min-w-0">
                <p className="font-semibold text-sm">{meta.label}</p>
                <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{meta.hint}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Gamification, Badges & Civic Coins ───────────────────────────── */}
      <section id="rewards" className="scroll-mt-24 glass-card p-6 sm:p-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5" />
              Civic Rewards & Recognition
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold">
              Earn coins and badges for improving your street
            </h2>
            <p className="text-sm text-muted-foreground">
              Meaningful participation is rewarded with an auditable Civic Coin balance, animated
              achievement medals, and a spot on the public leaderboard.
            </p>
          </div>
          <Link href="/leaderboard">
            <Button variant="outline" size="sm" className="gap-2">
              <Trophy className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              View leaderboard
            </Button>
          </Link>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-center">
          {/* Animated badges */}
          <div className="lg:col-span-7 grid sm:grid-cols-3 gap-4">
            {BADGE_ORDER.map((type, idx) => (
              <div
                key={type}
                className="rounded-2xl border border-border bg-background/60 dark:bg-foreground/[0.02] p-4 flex flex-col items-center text-center gap-3"
              >
                <BadgeMedal type={type} size={64} index={idx} />
                <div>
                  <p className="font-semibold text-sm">{BADGE_META[type].name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {BADGE_META[type].description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Coin payouts */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            {[
              { label: 'File a report', amount: COIN_REWARDS.REPORT_FILED },
              { label: 'Report gets fixed', amount: COIN_REWARDS.REPORT_RESOLVED },
              { label: 'Back a neighbour', amount: COIN_REWARDS.UPVOTE_CAST },
              { label: 'Unlock a badge', amount: COIN_REWARDS.BADGE_EARNED },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-border bg-background/60 dark:bg-foreground/[0.03] p-4"
              >
                <p className="text-2xl font-extrabold text-amber-600 dark:text-amber-400 tabular-nums">
                  +{item.amount}
                </p>
                <p className="text-xs text-muted-foreground mt-1">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Bottom CTA ───────────────────────────────────────────────────── */}
      <section className="glass-card p-8 sm:p-12 text-center relative overflow-hidden">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-48 bg-sky-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative max-w-xl mx-auto space-y-5">
          <h2 className="text-2xl sm:text-3xl font-bold">
            Ready to see what&apos;s happening in your area?
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            Create an account in under a minute to explore live reports on the city feed and map,
            back issues near you, and file your first report.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <Link href="/register" className="w-full sm:w-auto">
              <Button size="lg" variant="gradient" className="gap-2 w-full sm:w-auto">
                <UserPlus className="w-4 h-4" />
                Create free account
              </Button>
            </Link>
            <Link href="/login" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="gap-2 w-full sm:w-auto">
                <LogIn className="w-4 h-4" />
                Sign in
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
