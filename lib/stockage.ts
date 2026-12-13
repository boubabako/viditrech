import { mkdir, readFile, writeFile } from 'fs/promises';
import path from 'path';

// Stockage des images téléversées : Netlify Blobs en production, disque local en développement.
// Les URLs publiques sont toujours de la forme /api/media/<nom> quel que soit le mode.

export function surNetlify() {
  return process.env.NETLIFY === 'true' || Boolean(process.env.NETLIFY_BLOBS_CONTEXT);
}

export async function ecrireImage(nom: string, donnees: Buffer, typeMime: string) {
  if (surNetlify()) {
    const { getStore } = await import('@netlify/blobs');
    const store = getStore('uploads');
    const tableau = donnees.buffer.slice(donnees.byteOffset, donnees.byteOffset + donnees.byteLength) as ArrayBuffer;
    await store.set(nom, tableau, { metadata: { typeMime } });
    return;
  }
  const dossier = path.join(process.cwd(), 'public', 'uploads');
  await mkdir(dossier, { recursive: true });
  await writeFile(path.join(dossier, nom), donnees);
}

export async function lireImage(nom: string): Promise<{ donnees: Buffer; typeMime: string } | null> {
  if (surNetlify()) {
    const { getStore } = await import('@netlify/blobs');
    const store = getStore('uploads');
    const resultat = await store.getWithMetadata(nom, { type: 'arrayBuffer' }).catch(() => null);
    if (!resultat?.data) return null;
    return {
      donnees: Buffer.from(resultat.data as ArrayBuffer),
      typeMime: String(resultat.metadata?.typeMime ?? 'image/jpeg')
    };
  }
  try {
    const donnees = await readFile(path.join(process.cwd(), 'public', 'uploads', nom));
    const extension = nom.split('.').pop()?.toLowerCase() ?? '';
    const types: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', avif: 'image/avif' };
    return { donnees, typeMime: types[extension] ?? 'application/octet-stream' };
  } catch {
    return null;
  }
}
