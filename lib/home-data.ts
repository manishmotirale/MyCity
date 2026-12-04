import { prisma } from '@/lib/prisma';

/**
 * Summaries for the role-aware home page. Each loader swallows database errors
 * and returns null so the page can still render its "database unreachable"
 * banner instead of throwing.
 */

export interface PublicStats {
  total: number;
  resolved: number;
  pending: number;
  inProgress: number;
  citizens: number;
}

export async function getPublicStats(): Promise<PublicStats | null> {
  try {
    const [statusGroups, citizens] = await Promise.all([
      prisma.issue.groupBy({ by: ['status'], _count: { _all: true } }),
      prisma.user.count(),
    ]);
    const counts = Object.fromEntries(statusGroups.map((g) => [g.status, g._count._all]));
    const resolved = counts.RESOLVED ?? 0;
    const pending = counts.PENDING ?? 0;
    const inProgress = counts.IN_PROGRESS ?? 0;
    const total = statusGroups.reduce((sum, g) => sum + g._count._all, 0);
    return { total, resolved, pending, inProgress, citizens };
  } catch {
    return null;
  }
}

export interface CitizenSummary {
  filed: number;
  badges: number;
  coins: number;
}

export async function getCitizenSummary(userId: string): Promise<CitizenSummary | null> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        coins: true,
        _count: { select: { issues: true, badges: true } },
      },
    });

    return {
      filed: user?._count.issues ?? 0,
      badges: user?._count.badges ?? 0,
      coins: user?.coins ?? 0,
    };
  } catch {
    return null;
  }
}

export interface AuthoritySummary {
  awaitingAction: number;
  inProgress: number;
  closed: number;
}

export async function getAuthoritySummary(): Promise<AuthoritySummary | null> {
  try {
    const [awaitingAction, inProgress, closed] = await Promise.all([
      prisma.issue.count({ where: { status: 'VALIDATED' } }),
      prisma.issue.count({ where: { status: 'IN_PROGRESS' } }),
      prisma.issue.count({ where: { status: 'RESOLVED' } }),
    ]);
    return { awaitingAction, inProgress, closed };
  } catch {
    return null;
  }
}

export interface AdminSummary {
  users: number;
  authorities: number;
}

export async function getAdminSummary(): Promise<AdminSummary | null> {
  try {
    const [users, authorities] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: 'AUTHORITY' } }),
    ]);
    return { users, authorities };
  } catch {
    return null;
  }
}

/**
 * Mean time from report to resolution, in days. Returns null when nothing has
 * been resolved yet, so callers can show a dash rather than "0 days".
 */
export async function getAverageResolutionDays(): Promise<number | null> {
  try {
    const resolved = await prisma.issue.findMany({
      where: { status: 'RESOLVED' },
      select: { createdAt: true, updatedAt: true },
    });
    if (resolved.length === 0) return null;

    const totalMs = resolved.reduce(
      (sum, i) => sum + (i.updatedAt.getTime() - i.createdAt.getTime()),
      0
    );
    return totalMs / resolved.length / (1000 * 60 * 60 * 24);
  } catch {
    return null;
  }
}

export interface IssueBreakdown {
  total: number;
  byStatus: Record<string, number>;
  byCategory: Record<string, number>;
}

/** Counts grouped by status and category, for the admin analytics panel. */
export async function getIssueBreakdown(): Promise<IssueBreakdown | null> {
  try {
    const [total, statusGroups, categoryGroups] = await Promise.all([
      prisma.issue.count(),
      prisma.issue.groupBy({ by: ['status'], _count: { _all: true } }),
      prisma.issue.groupBy({ by: ['category'], _count: { _all: true } }),
    ]);

    return {
      total,
      byStatus: Object.fromEntries(statusGroups.map((g) => [g.status, g._count._all])),
      byCategory: Object.fromEntries(categoryGroups.map((g) => [g.category, g._count._all])),
    };
  } catch {
    return null;
  }
}

export interface FeedSidebarData {
  needsVotes: {
    id: string;
    title: string;
    category: string;
    address: string;
    upvotes: number;
  }[];
  topContributors: {
    id: string;
    name: string | null;
    image: string | null;
    coins: number;
    reports: number;
  }[];
  categoryCounts: Record<string, number>;
}

/** Lightweight sidebar widgets for the signed-in community feed. */
export async function getFeedSidebarData(): Promise<FeedSidebarData | null> {
  try {
    const [pendingIssues, topUsers, categoryGroups] = await Promise.all([
      prisma.issue.findMany({
        where: { status: 'PENDING' },
        orderBy: [{ upvotes: { _count: 'desc' } }, { createdAt: 'desc' }],
        take: 3,
        select: {
          id: true,
          title: true,
          category: true,
          address: true,
          _count: { select: { upvotes: true } },
        },
      }),
      prisma.user.findMany({
        where: { coins: { gt: 0 } },
        orderBy: [{ coins: 'desc' }, { createdAt: 'asc' }],
        take: 3,
        select: {
          id: true,
          name: true,
          image: true,
          coins: true,
          _count: { select: { issues: true } },
        },
      }),
      prisma.issue.groupBy({ by: ['category'], _count: { _all: true } }),
    ]);

    return {
      needsVotes: pendingIssues.map((i) => ({
        id: i.id,
        title: i.title,
        category: i.category,
        address: i.address,
        upvotes: i._count.upvotes,
      })),
      topContributors: topUsers.map((u) => ({
        id: u.id,
        name: u.name,
        image: u.image,
        coins: u.coins,
        reports: u._count.issues,
      })),
      categoryCounts: Object.fromEntries(categoryGroups.map((g) => [g.category, g._count._all])),
    };
  } catch {
    return null;
  }
}
