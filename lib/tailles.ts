// Tailles préenregistrées par type de rayon — modifiables dans le formulaire.
const GROUPES: Array<{ test: RegExp; tailles: string[] }> = [
  {
    test: /chaussure|derbie|basket|sandale|escarpin|mocassin|botte/i,
    tailles: ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45']
  },
  {
    test: /pantalon|jean|culotte/i,
    tailles: ['28', '30', '32', '34', '36', '38', '40', '42']
  },
  {
    test: /sac|accessoire|ceinture|chapeau|foulard|bijou|montre|lunette|porte/i,
    tailles: ['Taille Unique']
  },
  {
    test: /enfant|bébé|bebe/i,
    tailles: ['2 ans', '4 ans', '6 ans', '8 ans', '10 ans', '12 ans']
  }
];

const TAILLES_STANDARD = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export function taillesPourRayon(nomRayon: string): string[] {
  const groupe = GROUPES.find((item) => item.test.test(nomRayon));
  return groupe ? groupe.tailles : TAILLES_STANDARD;
}

export function toutesLesTailles(nomRayon: string): string[] {
  const preset = taillesPourRayon(nomRayon);
  return [...new Set([...preset, ...TAILLES_STANDARD, 'Taille Unique'])];
}
