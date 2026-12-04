import Link from 'next/link';
import { Sparkles, Camera } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { CATEGORY_META } from '@/lib/constants';

const QUICK_CATEGORIES = [
  'POTHOLE',
  'GARBAGE',
  'WATER_LEAK',
  'STREETLIGHT',
  'BLOCKED_DRAIN',
] as const;

interface FeedComposerProps {
  user: {
    name?: string | null;
    image?: string | null;
  };
}

export function FeedComposer({ user }: FeedComposerProps) {
  const displayName = user.name ?? 'Citizen';

  return (
    <div className="glass-card p-4 sm:p-5 space-y-3.5">
      <div className="flex items-center gap-3">
        <Avatar className="h-10 w-10 ring-2 ring-primary/15 flex-shrink-0">
          <AvatarImage src={user.image ?? undefined} alt={displayName} />
          <AvatarFallback className="text-xs">
            {displayName.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>

        <Link
          href="/report"
          className="flex-1 flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-border bg-foreground/[0.03] hover:bg-foreground/[0.06] hover:border-primary/35 transition-all text-left group"
          id="feed-composer-trigger"
        >
          <span className="text-xs sm:text-sm text-muted-foreground group-hover:text-foreground transition-colors truncate">
            Spotted a street issue? Upload a photo &amp; let AI draft the report...
          </span>
          <Camera className="w-4 h-4 text-primary flex-shrink-0" />
        </Link>

        <Link href="/report" className="hidden sm:block flex-shrink-0">
          <Button size="sm" variant="gradient" className="gap-1.5 h-10 px-4">
            <Sparkles className="w-3.5 h-3.5" />
            Report
          </Button>
        </Link>
      </div>

      {/* Quick category shortcuts */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-0.5">
        <span className="text-[11px] font-medium text-muted-foreground whitespace-nowrap">
          Quick report:
        </span>
        {QUICK_CATEGORIES.map((cat) => {
          const meta = CATEGORY_META[cat];
          return (
            <Link
              key={cat}
              href={`/report?category=${cat}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-border/70 bg-foreground/[0.02] hover:border-primary/40 hover:bg-primary/10 text-xs text-muted-foreground hover:text-foreground whitespace-nowrap transition-colors"
            >
              <span aria-hidden>{meta.icon}</span>
              {meta.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
