import type { Metadata } from 'next';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { UserRow } from '@/components/admin/UserRow';
import { PlatformStats } from '@/components/admin/PlatformStats';
import { getAverageResolutionDays, getIssueBreakdown } from '@/lib/home-data';
import { Shield, Users, CheckCircle2 } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Admin',
  description: 'Manage user roles and monitor platform-wide issue resolution analytics.',
};

export default async function AdminPage() {
  const session = await getSession();

  const [usersResult, breakdown, averageResolutionDays] = await Promise.all([
    prisma.user
      .findMany({
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
          reputationScore: true,
          createdAt: true,
          _count: { select: { issues: true, upvotes: true, badges: true } },
        },
      })
      .catch(() => null),
    getIssueBreakdown(),
    getAverageResolutionDays(),
  ]);

  const dbError = usersResult === null;
  const users = usersResult ?? [];

  const counts = {
    total: users.length,
    citizens: users.filter((u) => u.role === 'CITIZEN').length,
    authorities: users.filter((u) => u.role === 'AUTHORITY').length,
    admins: users.filter((u) => u.role === 'ADMIN').length,
  };

  return (
    <div className="space-y-8">
      {dbError && (
        <div className="px-5 py-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300 text-sm">
          Could not reach the database. Check <code className="bg-amber-500/20 px-1 rounded">DATABASE_URL</code> and try again.
        </div>
      )}

      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/25">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Admin</h1>
          <p className="text-sm text-muted-foreground">
            Who is on the platform and how reports are moving
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Users', value: counts.total, icon: Users, color: 'text-primary' },
          { label: 'Citizens', value: counts.citizens, icon: Users, color: 'text-muted-foreground' },
          { label: 'Authorities', value: counts.authorities, icon: CheckCircle2, color: 'text-amber-600 dark:text-amber-400' },
          { label: 'Admins', value: counts.admins, icon: Shield, color: 'text-purple-600 dark:text-purple-400' },
        ].map((stat) => (
          <div key={stat.label} className="glass-card p-5 text-center">
            <stat.icon className={`w-5 h-5 mx-auto mb-2 ${stat.color}`} />
            <p className={`text-2xl font-bold tabular-nums ${stat.color}`}>{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Report analytics */}
      <PlatformStats breakdown={breakdown} averageResolutionDays={averageResolutionDays} />

      {/* User table */}
      <div className="glass-card overflow-hidden">
        <div className="px-6 py-4 border-b border-foreground/10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-muted-foreground" />
            <h2 className="font-semibold text-sm">All users</h2>
          </div>
          <p className="text-xs text-muted-foreground">
            Change roles inline — updates apply on the user&apos;s next request.
          </p>
        </div>

        <div className="divide-y divide-foreground/5">
          {users.map((user) => (
            <UserRow
              key={user.id}
              user={{ ...user, createdAt: user.createdAt.toISOString() }}
              isCurrentUser={user.id === session?.user.id}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
