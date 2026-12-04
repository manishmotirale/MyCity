'use client';

import dynamic from 'next/dynamic';
import { Loader2, MapPin } from 'lucide-react';
import type { MapIssuePoint } from '@/components/home/IssueMapCanvas';

const IssueMapCanvas = dynamic(() => import('@/components/home/IssueMapCanvas'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-muted/40">
      <Loader2 className="w-6 h-6 text-primary animate-spin" />
    </div>
  ),
});

const LEGEND = [
  { label: 'Pending', dot: 'bg-slate-400' },
  { label: 'Validated', dot: 'bg-amber-500' },
  { label: 'In Progress', dot: 'bg-sky-500' },
  { label: 'Resolved', dot: 'bg-emerald-500' },
];

export function IssueMapView({ issues }: { issues: MapIssuePoint[] }) {
  return (
    <div className="glass-card overflow-hidden">
      <div className="px-4 sm:px-5 py-3 border-b border-border flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-primary" />
          Showing <span className="text-foreground font-semibold">{issues.length}</span> pinned
          report{issues.length === 1 ? '' : 's'} — click any marker for details
        </p>
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          {LEGEND.map((item) => (
            <span key={item.label} className="flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded-full ${item.dot}`} />
              {item.label}
            </span>
          ))}
        </div>
      </div>

      <div className="relative w-full h-[460px]">
        <IssueMapCanvas issues={issues} />
      </div>
    </div>
  );
}
