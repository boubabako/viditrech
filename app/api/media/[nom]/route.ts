import { NextRequest, NextResponse } from 'next/server';
import { lireImage } from '@/lib/stockage';

// Sert les images téléversées, en local comme sur Netlify.
export async function GET(_request: NextRequest, contexte: { params: Promise<{ nom: string }> }) {
  const { nom } = await contexte.params;

  if (!/^[\w.-]+$/.test(nom)) {
    return NextResponse.json({ erreur: 'Nom invalide' }, { status: 400 });
  }

  const image = await lireImage(nom);
  if (!image) {
    return NextResponse.json({ erreur: 'Image introuvable' }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(image.donnees), {
    headers: {
      'Content-Type': image.typeMime,
      'Cache-Control': 'public, max-age=31536000, immutable'
    }
  });
}
