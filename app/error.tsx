'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RotateCcw, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[MyCity error boundary]', error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
      <div className="glass-card p-8 sm:p-10 max-w-md w-full space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-destructive/10 border border-destructive/25 flex items-center justify-center">
          <AlertTriangle className="w-7 h-7 text-destructive" />
        </div>

        <div>
          <h1 className="text-xl font-bold mb-1.5">Something went wrong</h1>
          <p className="text-sm text-muted-foreground">
            An unexpected error occurred while loading this page. You can retry or head back to the
            feed.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <Button onClick={reset} className="gap-2 flex-1">
            <RotateCcw className="w-4 h-4" />
            Try again
          </Button>
          <Link href="/" className="flex-1">
            <Button variant="outline" className="gap-2 w-full">
              <ArrowLeft className="w-4 h-4" />
              Back to reports
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
