export function prixRemise(prix: number, remisePct: number): number {
  if (!remisePct) return prix;
  return Math.max(0, Math.round(prix * (1 - remisePct / 100)));
}
