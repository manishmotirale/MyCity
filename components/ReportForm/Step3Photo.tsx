'use client';

import { useState, useCallback } from 'react';
import Image from 'next/image';
import { Upload, X, Loader2, ImageIcon, Sparkles, Check, Wand2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { uploadImage } from '@/lib/upload-client';
import { CATEGORY_META } from '@/lib/constants';
import { toast } from '@/hooks/use-toast';

export interface AiDraftSuggestion {
  category: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
}

interface Step3PhotoProps {
  data: { photoUrl: string; category: string; address: string };
  onChange: (field: 'photoUrl', value: string) => void;
  onApplyAi: (suggestion: AiDraftSuggestion, mode: 'all' | 'description') => void;
  errors: Record<string, string>;
}

const SEVERITY_BADGE = {
  low: 'bg-slate-500/15 text-slate-700 border-slate-500/30 dark:text-slate-300',
  medium: 'bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-300',
  high: 'bg-red-500/15 text-red-700 border-red-500/30 dark:text-red-300',
} as const;

export function Step3Photo({ data, onChange, onApplyAi, errors }: Step3PhotoProps) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState<{
    mode: 'ai-vision' | 'smart-assist';
    provider: string;
    note?: string;
    suggestion: AiDraftSuggestion;
  } | null>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setUploading(true);
      setAiResult(null);
      try {
        onChange('photoUrl', await uploadImage(file, 'issue'));
      } catch (err) {
        toast({
          title: 'Upload failed',
          description: err instanceof Error ? err.message : 'Could not upload that photo.',
          variant: 'destructive',
        });
      } finally {
        setUploading(false);
      }
    },
    [onChange]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  async function handleAnalyzePhoto() {
    if (!data.photoUrl) return;
    setAnalyzing(true);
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
          title: 'AI analysis failed',
          description: payload.error ?? 'Could not analyze this photo.',
          variant: 'destructive',
        });
        return;
      }
      setAiResult(payload);
    } catch {
      toast({
        title: 'AI analysis failed',
        description: 'Network error while analyzing photo. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setAnalyzing(false);
    }
  }

  const suggestedCatMeta = aiResult
    ? CATEGORY_META[aiResult.suggestion.category as keyof typeof CATEGORY_META]
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-1">Upload a photo of the problem</h2>
        <p className="text-sm text-muted-foreground">
          Start with one clear shot. Once uploaded, our AI assistant can inspect the photo and draft
          the category, title, and description for you.
        </p>
      </div>

      {/* Upload zone */}
      {!data.photoUrl && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-200 ${
            dragOver
              ? 'border-sky-500 bg-sky-500/10'
              : 'border-foreground/20 hover:border-foreground/40 hover:bg-foreground/[0.02]'
          }`}
        >
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="absolute inset-0 opacity-0 cursor-pointer"
            onChange={handleFileChange}
            id="photo-upload-input"
          />
          {uploading ? (
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
              <p className="text-sm text-muted-foreground">Uploading photo...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center">
                <Upload className="w-7 h-7 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  Drag & drop or <span className="text-primary">click to browse</span>
                </p>
                <p className="text-xs text-muted-foreground mt-1">PNG, JPG, WEBP up to 10MB</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Preview + AI Vision Assistant */}
      {data.photoUrl && (
        <div className="space-y-4">
          <div className="relative rounded-2xl overflow-hidden border border-foreground/10">
            <Image
              src={data.photoUrl}
              alt="Issue photo preview"
              width={800}
              height={400}
              className="w-full object-cover max-h-64"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 to-transparent" />
            <div className="absolute top-3 right-3">
              <Button
                type="button"
                size="icon"
                variant="destructive"
                onClick={() => {
                  onChange('photoUrl', '');
                  setAiResult(null);
                }}
                className="w-8 h-8 rounded-full"
                aria-label="Remove photo"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="absolute bottom-3 left-3 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-950/75 border border-emerald-500/40 backdrop-blur-md">
              <ImageIcon className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-xs text-emerald-300 font-medium">Photo attached</span>
            </div>
          </div>

          {/* AI Assist Card */}
          <div className="rounded-2xl border border-primary/25 bg-primary/[0.04] p-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center flex-shrink-0 shadow-md shadow-sky-500/20">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold">AI Photo-to-Description Assistant</p>
                  <p className="text-xs text-muted-foreground">
                    Inspects your uploaded photo to suggest the category, title, and description.
                  </p>
                </div>
              </div>

              <Button
                type="button"
                size="sm"
                variant={aiResult ? 'outline' : 'gradient'}
                onClick={handleAnalyzePhoto}
                loading={analyzing}
                className="gap-1.5 flex-shrink-0"
                id="ai-analyze-photo-btn"
              >
                <Wand2 className="w-3.5 h-3.5" />
                {aiResult ? 'Re-analyze' : 'Generate description'}
              </Button>
            </div>

            {aiResult && (
              <div className="rounded-xl border border-border bg-card/80 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded-full bg-primary/15 text-primary font-semibold">
                      {aiResult.provider}
                    </span>
                    {suggestedCatMeta && (
                      <span className="px-2 py-0.5 rounded-full border border-border bg-foreground/[0.03]">
                        {suggestedCatMeta.icon} {suggestedCatMeta.label}
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded-full border uppercase text-[10px] font-semibold ${SEVERITY_BADGE[aiResult.suggestion.severity]}`}
                    >
                      {aiResult.suggestion.severity} priority
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-medium text-muted-foreground">Suggested title</p>
                  <p className="text-sm font-semibold">{aiResult.suggestion.title}</p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-medium text-muted-foreground">Suggested description</p>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {aiResult.suggestion.description}
                  </p>
                </div>

                {aiResult.note && (
                  <p className="text-[11px] text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-1.5">
                    {aiResult.note}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => onApplyAi(aiResult.suggestion, 'all')}
                    className="gap-1.5"
                    id="ai-apply-all-btn"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Use AI draft & continue
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onApplyAi(aiResult.suggestion, 'description')}
                    id="ai-apply-desc-btn"
                  >
                    Use description only
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {errors.photoUrl && <p className="text-xs text-destructive">{errors.photoUrl}</p>}
    </div>
  );
}
