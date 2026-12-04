'use client';

import { useState } from 'react';
import { Share2, Check } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export function FeedShareButton({ issueId, title }: { issueId: string; title: string }) {
  const [copied, setCopied] = useState(false);

  async function handleShare(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    const url = `${window.location.origin}/issue/${issueId}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${title} — MyCity`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast({
        title: 'Link copied',
        description: 'Share with neighbours to help gather votes.',
        variant: 'success',
      });
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore dismissed native share sheet.
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors"
      title="Share report link"
    >
      {copied ? (
        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
      ) : (
        <Share2 className="w-3.5 h-3.5" />
      )}
      <span className="hidden sm:inline">{copied ? 'Copied' : 'Share'}</span>
    </button>
  );
}
