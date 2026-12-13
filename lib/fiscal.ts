export type FiscalInvoiceRequest = {
  venteId: string;
  numero: string;
  totalFcfa: number;
};

export type FiscalInvoiceResult = {
  statut: 'NON_CONFIGURE' | 'EN_ATTENTE' | 'EMISE' | 'ERREUR';
  reference?: string;
  message?: string;
};

export interface FiscalProvider {
  creerFacture(input: FiscalInvoiceRequest): Promise<FiscalInvoiceResult>;
}

class DisabledFiscalProvider implements FiscalProvider {
  async creerFacture(): Promise<FiscalInvoiceResult> {
    return { statut: 'NON_CONFIGURE', message: 'Intégration FNE/RNE non validée' };
  }
}

export function getFiscalProvider(): FiscalProvider {
  return new DisabledFiscalProvider();
}
