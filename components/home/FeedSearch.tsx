'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface FeedSearchProps {
  initialQuery?: string;
  sort: string;
  status?: string;
  category?: string;
  view?: 'grid' | 'map';
}

export function FeedSearch({
  initialQuery = '',
  sort,
  status,
  category,
  view = 'grid',
}: FeedSearchProps) {
  const [value, setValue] = useState(initialQuery);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function apply(nextQ: string) {
    const params = new URLSearchParams();
    if (sort && sort !== 'newest') params.set('sort', sort);
    if (status) params.set('status', status);
    if (category) params.set('category', category);
    if (view === 'map') params.set('view', 'map');
    const trimmed = nextQ.trim();
    if (trimmed) params.set('q', trimmed);
    const qs = params.toString();

    startTransition(() => {
      router.push(`${qs ? `/?${qs}` : '/'}#feed`);
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    apply(value);
  }

  function handleClear() {
    setValue('');
    apply('');
  }

  return (
    <form onSubmit={handleSubmit} className="relative w-full">
      {isPending ? (
        <Loader2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary animate-spin pointer-events-none" />
      ) : (
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
      )}
      <Input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search title, area, street..."
        aria-label="Search reports"
        className="h-9 pl-9 pr-8 text-xs rounded-xl"
      />
      {value && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </form>
  );
}
