import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { normaliserConfig, resoudreTheme } from '@/lib/themes';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const row = await db.contenuSite.findUnique({ where: { cle: 'theme.config' } });
    const theme = resoudreTheme(normaliserConfig(row?.valeur));
    return NextResponse.json({ theme }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ theme: null });
  }
}
