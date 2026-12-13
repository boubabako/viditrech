export type Role = 'CAISSIERE' | 'PATRON' | 'ADMINISTRATEUR';

export const PERMISSIONS = {
  CAISSE_ET_COMMANDES: ['CAISSIERE', 'PATRON', 'ADMINISTRATEUR'],
  ARTICLES_STOCK_ETIQUETTES: ['CAISSIERE', 'PATRON', 'ADMINISTRATEUR'],
  TABLEAU_BORD_ET_AUDIT: ['PATRON', 'ADMINISTRATEUR'],
  ADMINISTRATION: ['ADMINISTRATEUR']
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

export function hasPermission(role: Role, permission: Permission): boolean {
  return (PERMISSIONS[permission] as readonly Role[]).includes(role);
}

export const ROLE_LABELS: Record<Role, string> = {
  CAISSIERE: 'Caissière',
  PATRON: 'Patron',
  ADMINISTRATEUR: 'Administrateur'
};
