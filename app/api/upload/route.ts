import { randomBytes } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { appendAudit } from '@/lib/audit';
import { errorResponse, requireApiAuth } from '@/lib/auth';
import { ecrireImage } from '@/lib/stockage';

const TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif'
};

const TAILLE_MAX = 5 * 1024 * 1024;

export async function POST(request: NextRequest) {
  try {
    const auth = await requireApiAuth('ARTICLES_STOCK_ETIQUETTES');
    const formData = await request.formData().catch(() => null);
    const fichier = formData?.get('fichier');

    if (!(fichier instanceof File)) {
      return NextResponse.json({ erreur: 'Aucun fichier reçu' }, { status: 400 });
    }
    const extension = TYPES[fichier.type];
    if (!extension) {
      return NextResponse.json({ erreur: 'Format accepté : JPG, PNG, WebP ou AVIF' }, { status: 400 });
    }
    if (fichier.size > TAILLE_MAX) {
      return NextResponse.json({ erreur: 'Image trop lourde (5 Mo maximum)' }, { status: 400 });
    }

    const nom = `${Date.now()}-${randomBytes(6).toString('hex')}.${extension}`;
    await ecrireImage(nom, Buffer.from(await fichier.arrayBuffer()), fichier.type);

    const url = `/api/media/${nom}`;
    await appendAudit({
      actorId: auth.user.id,
      action: 'IMAGE_TELEVERSEE',
      entityType: 'Upload',
      entityId: nom,
      after: { url, taille: fichier.size }
    });

    return NextResponse.json({ url }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
