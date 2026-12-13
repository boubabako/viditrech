import { describe, expect, it } from 'vitest';
import { getFiscalProvider } from '@/lib/fiscal';

describe('extension fiscale', () => {
  it('reste désactivée tant que FNE/RNE n’est pas validée', async () => {
    const provider = getFiscalProvider();
    const result = await provider.creerFacture({ venteId: 'v1', numero: 'VTE-1', totalFcfa: 1000 });

    expect(result.statut).toBe('NON_CONFIGURE');
  });
});
