import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isCloudinaryConfigured } from '@/lib/cloudinary';

export const dynamic = 'force-dynamic';

/**
 * GET /api/health
 * Lightweight readiness check for deployment platforms and uptime monitors.
 * Exposes service status only — never leaks secrets or connection strings.
 */
export async function GET() {
  const aiProvider = process.env.GEMINI_API_KEY?.trim()
    ? 'gemini'
    : process.env.OPENAI_API_KEY?.trim()
      ? 'openai'
      : 'smart-draft';

  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      status: 'ok',
      database: 'connected',
      uploads: isCloudinaryConfigured() ? 'cloudinary' : 'unconfigured',
      aiProvider,
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      {
        status: 'degraded',
        database: 'unreachable',
        uploads: isCloudinaryConfigured() ? 'cloudinary' : 'unconfigured',
        aiProvider,
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
