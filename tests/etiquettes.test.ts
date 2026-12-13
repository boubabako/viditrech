import { describe, expect, it } from 'vitest';
import { chunkEtiquettes } from '@/lib/labels';

describe('étiquettes A4', () => {
  it('place neuf étiquettes par page', () => {
    const pages = chunkEtiquettes([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(pages).toHaveLength(1);
    expect(pages[0]).toHaveLength(9);
  });

  it('produit deux pages A4 pour dix étiquettes', () => {
    const pages = chunkEtiquettes([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

    expect(pages).toHaveLength(2);
    expect(pages[0]).toHaveLength(9);
    expect(pages[1]).toEqual([10]);
  });
});
