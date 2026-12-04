import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { revalidatePath } from 'next/cache';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { UpdateUserRoleSchema } from '@/lib/validations';

/**
 * PATCH /api/admin/users/[id]/role
 * Allows an ADMIN to promote or demote another user's role directly from /admin.
 * Blocks self-demotion so the active admin cannot lock themselves out.
 */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { id } = await params;

  try {
    const body = await req.json();
    const parsed = UpdateUserRoleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
    }

    const { role } = parsed.data;

    if (id === session.user.id && role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'You cannot demote your own admin account.' },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true },
    });

    if (!existing) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { role },
      select: { id: true, name: true, email: true, role: true },
    });

    revalidatePath('/admin');
    revalidatePath('/');
    revalidatePath('/leaderboard');

    return NextResponse.json(updated);
  } catch (error) {
    console.error('[PATCH /api/admin/users/[id]/role]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
