import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { IssueCategory, IssueStatus } from '@prisma/client';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

const STATUSES = Object.values(IssueStatus);
const CATEGORIES = Object.values(IssueCategory);

// Reads search params, so it can never be prerendered. Declaring this stops the
// build from attempting static analysis and logging a dynamic-usage error.
export const dynamic = 'force-dynamic';

/**
 * GET /api/issues — list issues, optionally filtered by status or author.
 * Requires a signed-in session so live reports are only exposed after login.
 */
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const sort = searchParams.get('sort') ?? 'newest';
    const authorId = searchParams.get('authorId');

    const requestedStatus = searchParams.get('status');
    if (requestedStatus && !STATUSES.includes(requestedStatus as IssueStatus)) {
      return NextResponse.json({ error: 'Unknown status filter.' }, { status: 400 });
    }
    const status = requestedStatus as IssueStatus | null;

    const requestedCategory = searchParams.get('category');
    if (requestedCategory && !CATEGORIES.includes(requestedCategory as IssueCategory)) {
      return NextResponse.json({ error: 'Unknown category filter.' }, { status: 400 });
    }
    const category = requestedCategory as IssueCategory | null;

    const issues = await prisma.issue.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(category ? { category } : {}),
        ...(authorId ? { authorId } : {}),
      },
      include: {
        author: { select: { name: true, image: true, role: true } },
        _count: { select: { upvotes: true } },
      },
      orderBy: sort === 'most_upvoted' ? { upvotes: { _count: 'desc' } } : { createdAt: 'desc' },
    });

    return NextResponse.json(issues);
  } catch (error) {
    console.error('[GET /api/issues]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
