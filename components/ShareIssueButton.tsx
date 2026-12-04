'use client';

import { useState } from 'react';
import { Share2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';

export function ShareIssueButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${title} — MyCity`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast({
        title: 'Link copied',
        description: 'Share it with neighbours to help back this report.',
        variant: 'success',
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore user-cancelled share sheets.
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleShare}
      className="gap-1.5 h-10 px-4 rounded-xl"
      id="share-issue-btn"
    >
      {copied ? (
        <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
      ) : (
        <Share2 className="w-4 h-4" />
      )}
      {copied ? 'Copied' : 'Share'}
    </Button>
  );
}
