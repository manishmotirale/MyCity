'use client';

import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';
import type { MapIssuePoint } from '@/components/home/IssueMapCanvas';

const IssueMapCanvas = dynamic(() => import('@/components/home/IssueMapCanvas'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-muted/40">
      <Loader2 className="w-5 h-5 text-primary animate-spin" />
    </div>
  ),
});

export function IssueLocationMap({ issue }: { issue: MapIssuePoint }) {
  return (
    <div className="relative w-full h-56 rounded-xl overflow-hidden border border-foreground/10">
      <IssueMapCanvas issues={[issue]} />
    </div>
  );
}
