import { db } from './db';

export function slugify(value: string) {
  const slug = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return slug || 'article';
}

export async function uniqueSlug(model: 'rayon' | 'article', nom: string, excludeId?: string) {
  const base = slugify(nom);
  let candidate = base;
  let suffix = 2;

  while (true) {
    const existing =
      model === 'rayon'
        ? await db.rayon.findUnique({ where: { slug: candidate }, select: { id: true } })
        : await db.article.findUnique({ where: { slug: candidate }, select: { id: true } });

    if (!existing || existing.id === excludeId) return candidate;
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
}
