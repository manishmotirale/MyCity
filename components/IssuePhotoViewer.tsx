'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Expand } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface IssuePhotoViewerProps {
  src: string;
  alt: string;
  caption?: string;
  badge?: React.ReactNode;
  heightClass?: string;
}

export function IssuePhotoViewer({
  src,
  alt,
  caption,
  badge,
  heightClass = 'h-72 sm:h-80 lg:h-[340px]',
}: IssuePhotoViewerProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group relative block w-full rounded-2xl overflow-hidden border border-foreground/10 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={`View full-size photo: ${alt}`}
      >
        <div className={`relative w-full ${heightClass}`}>
          <Image
            src={src}
            alt={alt}
            fill
            priority
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            sizes="(max-width: 1024px) 100vw, 45vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-slate-950/35" />

          {badge && <div className="absolute top-3 left-3">{badge}</div>}

          <div className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950/75 border border-white/15 text-xs text-white/90 backdrop-blur-md opacity-90 group-hover:opacity-100 transition-opacity">
            <Expand className="w-3.5 h-3.5" />
            Zoom
          </div>

          {caption && (
            <p className="absolute bottom-3 left-3 text-xs font-medium text-white/90 bg-slate-950/70 px-2.5 py-1 rounded-lg backdrop-blur-md">
              {caption}
            </p>
          )}
        </div>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-4xl p-4 sm:p-6">
          <DialogHeader className="mb-3">
            <DialogTitle className="text-base truncate pr-8">{alt}</DialogTitle>
            <DialogDescription className="sr-only">
              Full-size view of {caption ? caption.toLowerCase() : 'the report photo'}
            </DialogDescription>
          </DialogHeader>
          <div className="relative w-full h-[65vh] rounded-xl overflow-hidden bg-muted">
            <Image src={src} alt={alt} fill className="object-contain" sizes="90vw" />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
