export function formatTelephoneCI(telephone: string): string {
  const digits = telephone.replace(/\D/g, '');
  const local = digits.startsWith('225') && digits.length === 13 ? digits.slice(3) : digits;
  const groupes = local.replace(/(\d{2})(?=\d)/g, '$1 ');
  return digits.startsWith('225') ? `+225 ${groupes}` : groupes;
}
