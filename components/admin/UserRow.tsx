'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
import { Loader2 } from 'lucide-react';
import { RoleBadge } from '@/components/RoleBadge';
import { toast } from '@/hooks/use-toast';

const ROLES = ['CITIZEN', 'AUTHORITY', 'ADMIN'] as const;

interface UserRowProps {
  user: {
    id: string;
    name: string | null;
    email: string | null;
    image: string | null;
    role: string;
    reputationScore: number;
    createdAt: string;
    _count: { issues: number; upvotes: number; badges: number };
  };
  isCurrentUser: boolean;
}

/**
 * Interactive user row for /admin. Admins can update another user's role
 * directly; lib/auth.ts refreshes roles from Postgres on each request, so
 * updates apply without forcing the user to sign out.
 */
export function UserRow({ user, isCurrentUser }: UserRowProps) {
  const [role, setRole] = useState(user.role);
  const [updating, setUpdating] = useState(false);
  const router = useRouter();

  async function handleRoleChange(nextRole: string) {
    if (nextRole === role || updating) return;
    const prevRole = role;
    setRole(nextRole);
    setUpdating(true);

    try {
      const res = await fetch(`/api/admin/users/${user.id}/role`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: nextRole }),
      });
      const payload = await res.json();

      if (!res.ok) {
        setRole(prevRole);
        toast({
          title: 'Could not update role',
          description: payload.error ?? 'Please try again.',
          variant: 'destructive',
        });
        return;
      }

      toast({
        title: 'Role updated',
        description: `${user.name ?? user.email ?? 'User'} is now ${nextRole.toLowerCase()}.`,
        variant: 'success',
      });
      router.refresh();
    } catch {
      setRole(prevRole);
      toast({
        title: 'Network error',
        description: 'Could not update role right now.',
        variant: 'destructive',
      });
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 px-6 py-4 hover:bg-foreground/[0.03] transition-colors">
      <div className="relative w-10 h-10 rounded-full bg-gradient-to-br from-sky-500 to-blue-600 flex-shrink-0 flex items-center justify-center overflow-hidden">
        {user.image ? (
          <Image src={user.image} alt={user.name ?? ''} fill className="object-cover" sizes="40px" />
        ) : (
          <span className="text-sm font-bold text-white">
            {(user.name ?? user.email ?? '?').slice(0, 2).toUpperCase()}
          </span>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="font-medium text-sm truncate">{user.name ?? 'No name'}</p>
          {isCurrentUser && (
            <span className="text-[10px] uppercase tracking-wide font-semibold text-primary">
              You
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground truncate">{user.email}</p>
        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground flex-wrap">
          <span>{user._count.issues} reports</span>
          <span>·</span>
          <span>{user._count.upvotes} votes</span>
          <span>·</span>
          <span>{user._count.badges} badges</span>
          <span>·</span>
          <span>{user.reputationScore} reputation</span>
          <span>·</span>
          <span>joined {formatDistanceToNow(new Date(user.createdAt), { addSuffix: true })}</span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 flex-shrink-0">
        <RoleBadge role={role} />
        {!isCurrentUser && (
          <div className="relative flex items-center">
            <select
              aria-label={`Change role for ${user.name ?? user.email ?? 'user'}`}
              value={role}
              disabled={updating}
              onChange={(e) => handleRoleChange(e.target.value)}
              className="h-8 rounded-lg border border-border bg-card px-2.5 pr-7 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-60 cursor-pointer"
            >
              {ROLES.map((r) => (
                <option key={r} value={r} className="bg-card text-foreground">
                  {r.charAt(0) + r.slice(1).toLowerCase()}
                </option>
              ))}
            </select>
            {updating && (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-primary absolute right-2 pointer-events-none" />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
