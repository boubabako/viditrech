import { NextResponse } from 'next/server';
import { errorResponse, requireApiAuth } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET() {
  try {
    await requireApiAuth('ARTICLES_STOCK_ETIQUETTES');
    const rayons = await db.rayon.findMany({
      where: { deletedAt: null },
      orderBy: [{ ordre: 'asc' }, { nom: 'asc' }]
    });
    return NextResponse.json({ rayons });
  } catch (error) {
    return errorResponse(error);
  }
}
