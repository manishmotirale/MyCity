'use client';

import { useState } from 'react';
import { Check, Sparkles, Loader2 } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { CATEGORY_META } from '@/lib/constants';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface Step1DetailsProps {
  data: { title: string; description: string; category: string; photoUrl?: string; address?: string };
  onChange: (field: 'title' | 'description' | 'category', value: string) => void;
  errors: Record<string, string>;
}

const CATEGORIES = Object.entries(CATEGORY_META);

export function Step1Details({ data, onChange, errors }: Step1DetailsProps) {
  const [drafting, setDrafting] = useState(false);

  async function handleDraftDescription() {
    if (!data.photoUrl) return;
    setDrafting(true);
    try {
      const res = await fetch('/api/ai/analyze-issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageUrl: data.photoUrl,
          categoryHint: data.category || undefined,
          addressHint: data.address || undefined,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        toast({
          title: 'Could not generate description',
          description: payload.error ?? 'Try again in a moment.',
          variant: 'destructive',
        });
        return;
      }
      if (!data.category && payload.suggestion?.category) {
        onChange('category', payload.suggestion.category);
      }
      if (!data.title.trim() && payload.suggestion?.title) {
        onChange('title', payload.suggestion.title);
      }
      if (payload.suggestion?.description) {
        onChange('description', payload.suggestion.description);
      }
      toast({
        title:
          payload.mode === 'ai-vision' ? 'Description generated from photo' : 'Smart draft ready',
        description: payload.note ?? 'Review and edit the description before submitting.',
        variant: 'success',
      });
    } catch {
      toast({
        title: 'AI assist unavailable',
        description: 'Please enter the description manually.',
        variant: 'destructive',
      });
    } finally {
      setDrafting(false);
    }
  }
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-1">What is the problem?</h2>
        <p className="text-sm text-muted-foreground">
          Be specific enough that someone could find it without asking you.
        </p>
      </div>

      {/* Category tiles. A 12-item dropdown is awkward on a phone, and tiles let
          each option carry a one-line explanation of what belongs in it. */}
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium mb-2">
          Category <span className="text-muted-foreground">*</span>
        </legend>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {CATEGORIES.map(([key, meta]) => {
            const selected = data.category === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onChange('category', key)}
                aria-pressed={selected}
                title={meta.hint}
                className={cn(
                  'relative text-left rounded-xl border p-3 transition-all duration-200',
                  'hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  selected
                    ? 'border-primary/60 bg-primary/10 shadow-sm'
                    : 'border-border bg-foreground/[0.02] hover:border-primary/30'
                )}
                id={`category-${key.toLowerCase()}`}
              >
                {selected && (
                  <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                    <Check className="w-2.5 h-2.5 text-primary-foreground" strokeWidth={3.5} />
                  </span>
                )}
                <span className="text-xl leading-none block mb-1.5" aria-hidden>
                  {meta.icon}
                </span>
                <span
                  className={cn(
                    'block text-xs font-medium leading-tight',
                    selected ? 'text-primary' : 'text-foreground'
                  )}
                >
                  {meta.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Explains the chosen tile without cluttering all twelve at once. */}
        {data.category && CATEGORY_META[data.category as keyof typeof CATEGORY_META] && (
          <p className="text-xs text-muted-foreground pt-1">
            {CATEGORY_META[data.category as keyof typeof CATEGORY_META].hint}
          </p>
        )}
        {errors.category && <p className="text-xs text-destructive">{errors.category}</p>}
      </fieldset>

      {/* Title */}
      <div className="space-y-2">
        <Label htmlFor="title">
          Title <span className="text-muted-foreground">*</span>
        </Label>
        <Input
          id="title"
          placeholder="e.g. Large pothole on MG Road near park entrance"
          value={data.title}
          onChange={(e) => onChange('title', e.target.value)}
          maxLength={100}
        />
        <div className="flex justify-between gap-3">
          {errors.title ? <p className="text-xs text-destructive">{errors.title}</p> : <span />}
          <p className="text-xs text-muted-foreground tabular-nums">{data.title.length}/100</p>
        </div>
      </div>

      {/* Description */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="description">
            Description <span className="text-muted-foreground">*</span>
          </Label>
          {data.photoUrl && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleDraftDescription}
              disabled={drafting}
              className="h-7 px-2.5 text-xs text-primary hover:text-primary gap-1.5"
              id="details-ai-draft-btn"
            >
              {drafting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              {drafting ? 'Analyzing photo...' : 'AI write from photo'}
            </Button>
          )}
        </div>
        <Textarea
          id="description"
          placeholder="How long has it been there? Is anyone at risk? Which side of the road, near which landmark?"
          value={data.description}
          onChange={(e) => onChange('description', e.target.value)}
          maxLength={1000}
          rows={5}
        />
        <div className="flex justify-between gap-3">
          {errors.description ? (
            <p className="text-xs text-destructive">{errors.description}</p>
          ) : (
            <span />
          )}
          <p className="text-xs text-muted-foreground tabular-nums">
            {data.description.length}/1000
          </p>
        </div>
      </div>
    </div>
  );
}
