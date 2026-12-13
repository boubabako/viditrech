export type EffetType =
  | 'neige'
  | 'feux'
  | 'coeurs'
  | 'fleurs'
  | 'oeufs'
  | 'croissants'
  | 'moutons'
  | 'feuilles'
  | 'cravates'
  | 'confettis'
  | 'crayons'
  | 'halloween'
  | 'rubans'
  | 'etiquettes'
  | 'moustaches';

export type RegleDate = 'fixe' | 'paques' | 'annuel' | 'promo';
export type Periode = { debut: string; fin: string };

export type EvenementDef = {
  id: string;
  nom: string;
  regle: RegleDate;
  principale: string;
  accent: string;
  effet: EffetType;
  message: string;
  debut?: string;
  fin?: string;
  periodes?: Periode[];
};

export type Activation = 'auto' | 'force' | 'off';
export type ModeTheme = 'evenementiel' | 'principal';

export type EvenementConfig = {
  activation: Activation;
  effet: boolean;
  quantite: number;
  vitesse: number;
  opacite: number;
  intensite: number;
  principale: string;
  accent: string;
  message: string;
  debut?: string;
  fin?: string;
  periodes?: Periode[];
};

export type ThemeConfig = { mode: ModeTheme; effets: boolean; evenements: Record<string, EvenementConfig> };

export type ThemeActif = {
  id: string;
  nom: string;
  principale: string;
  accent: string;
  message: string;
  effet: EffetType | null;
  quantite: number;
  vitesse: number;
  opacite: number;
  intensite: number;
  fond: string;
};

export const THEME_NORMAL = { principale: '#B0125B', accent: '#FFD23F' };
export const QUANTITE = { defaut: 16, min: 6, max: 50 };
export const VITESSE = { defaut: 1, min: 0.5, max: 2 };
export const OPACITE = { defaut: 90, min: 20, max: 100 };
export const INTENSITE = { defaut: 26, min: 8, max: 45 };
export const PAQUES_FENETRE = { avant: 3, apres: 1 };
export const CLE_APERCU = 'viditrech-theme-apercu';
export const FUSEAU = 'Africa/Abidjan';

export const PREFIXE_VOEU = 'VIDITRECH vous souhaite';

export const EVENEMENTS: EvenementDef[] = [
  { id: 'noel', nom: 'Noël', regle: 'fixe', debut: '12-01', fin: '12-25', principale: '#B4232A', accent: '#4F9BE0', effet: 'neige', message: 'un joyeux Noël !' },
  { id: 'saint-sylvestre', nom: 'Saint-Sylvestre', regle: 'fixe', debut: '12-26', fin: '12-31', principale: '#5B3A9E', accent: '#EAB308', effet: 'feux', message: 'un bon réveillon de la Saint-Sylvestre !' },
  { id: 'nouvel-an', nom: 'Bonne Année', regle: 'fixe', debut: '01-01', fin: '01-07', principale: '#9A6700', accent: '#F97316', effet: 'feux', message: 'une bonne et heureuse année !' },
  { id: 'saint-valentin', nom: 'Saint-Valentin', regle: 'fixe', debut: '02-07', fin: '02-14', principale: '#C2185B', accent: '#FB7185', effet: 'coeurs', message: 'une heureuse Saint-Valentin !' },
  { id: 'femmes', nom: 'Journée des femmes', regle: 'fixe', debut: '03-01', fin: '03-08', principale: '#7C3AED', accent: '#F472B6', effet: 'fleurs', message: 'une bonne fête à toutes les femmes !' },
  { id: 'paques', nom: 'Pâques', regle: 'paques', principale: '#0F7A72', accent: '#FBBF24', effet: 'oeufs', message: 'de joyeuses Pâques !' },
  {
    id: 'aid',
    nom: 'Aïd el-Fitr',
    regle: 'annuel',
    periodes: [{ debut: '2027-03-09', fin: '2027-03-11' }],
    principale: '#047857',
    accent: '#D4A017',
    effet: 'croissants',
    message: 'une bonne fête de l’Aïd el-Fitr, Aïd Moubarak !'
  },
  {
    id: 'tabaski',
    nom: 'Tabaski',
    regle: 'annuel',
    periodes: [{ debut: '2027-05-15', fin: '2027-05-17' }],
    principale: '#8A5A1F',
    accent: '#2E8B57',
    effet: 'moutons',
    message: 'une bonne fête de Tabaski !'
  },
  { id: 'travail', nom: 'Fête du travail', regle: 'fixe', debut: '05-01', fin: '05-01', principale: '#C0262C', accent: '#F59E0B', effet: 'feuilles', message: 'une bonne fête du travail !' },
  { id: 'meres', nom: 'Fête des mères', regle: 'fixe', debut: '05-24', fin: '05-31', principale: '#C72C6C', accent: '#F9A8D4', effet: 'coeurs', message: 'une bonne fête à toutes les mamans !' },
  { id: 'peres', nom: 'Fête des pères', regle: 'fixe', debut: '06-15', fin: '06-21', principale: '#2447B0', accent: '#38BDF8', effet: 'cravates', message: 'une bonne fête à tous les papas !' },
  { id: 'independance', nom: 'Fête nationale', regle: 'fixe', debut: '08-01', fin: '08-07', principale: '#C2410C', accent: '#15803D', effet: 'confettis', message: 'une bonne fête de l’Indépendance !' },
  { id: 'rentree', nom: 'Rentrée scolaire', regle: 'fixe', debut: '09-01', fin: '09-15', principale: '#0E7490', accent: '#FACC15', effet: 'crayons', message: 'une excellente rentrée scolaire !' },
  { id: 'halloween', nom: 'Halloween', regle: 'fixe', debut: '10-25', fin: '10-31', principale: '#B45309', accent: '#7C3AED', effet: 'halloween', message: 'un joyeux Halloween !' },
  { id: 'octobre-rose', nom: 'Octobre Rose', regle: 'fixe', debut: '10-01', fin: '10-31', principale: '#C93B7F', accent: '#F9A8D4', effet: 'rubans', message: 'un Octobre Rose solidaire contre le cancer du sein.' },
  { id: 'black-friday', nom: 'Black Friday', regle: 'fixe', debut: '11-20', fin: '11-30', principale: '#2B2B2F', accent: '#FFD23F', effet: 'etiquettes', message: 'un excellent Black Friday : profitez des remises !' },
  { id: 'novembre-bleu', nom: 'Novembre Bleu', regle: 'fixe', debut: '11-01', fin: '11-30', principale: '#1D4ED8', accent: '#7DD3FC', effet: 'moustaches', message: 'un Novembre Bleu en bonne santé, messieurs !' },
  { id: 'promo', nom: 'Promotion', regle: 'promo', periodes: [], principale: '#B0125B', accent: '#FFD23F', effet: 'etiquettes', message: 'de bonnes affaires pendant nos promotions !' }
];

const ANCIENS_MESSAGES = new Set([
  'Joyeux Noël !', 'Bon réveillon de la Saint-Sylvestre !', 'Bonne et heureuse année !', 'Heureuse Saint-Valentin !',
  'Bonne fête à toutes les femmes !', 'Joyeuses Pâques !', 'Aïd Moubarak à tous !', 'Bonne fête de Tabaski !',
  'Bonne fête du travail !', 'Bonne fête à toutes les mamans !', 'Bonne fête à tous les papas !', 'Bonne fête de l’Indépendance !',
  'Bonne rentrée à tous !', 'Joyeux Halloween !', 'Octobre Rose : ensemble contre le cancer du sein',
  'Black Friday : des remises sur toute la boutique !', 'Novembre Bleu : prenons soin de la santé des hommes', 'Promotion en cours : profitez-en !'
]);

const HEX = /^#[0-9a-fA-F]{6}$/;
const MMJJ = /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const ISO = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const JOUR_MS = 86_400_000;

function borne(valeur: unknown, min: number, max: number, defaut: number) {
  const nombre = Number(valeur);
  return Number.isFinite(nombre) ? Math.min(max, Math.max(min, nombre)) : defaut;
}

export function configParDefaut(def: EvenementDef): EvenementConfig {
  return {
    activation: 'auto',
    effet: true,
    quantite: QUANTITE.defaut,
    vitesse: VITESSE.defaut,
    opacite: OPACITE.defaut,
    intensite: INTENSITE.defaut,
    principale: def.principale,
    accent: def.accent,
    message: def.message,
    ...(def.regle === 'fixe' ? { debut: def.debut, fin: def.fin } : {}),
    ...(def.regle === 'annuel' || def.regle === 'promo' ? { periodes: [...(def.periodes ?? [])] } : {})
  };
}

export function configGlobaleParDefaut(): ThemeConfig {
  return { mode: 'evenementiel', effets: true, evenements: Object.fromEntries(EVENEMENTS.map((def) => [def.id, configParDefaut(def)])) };
}

const ACTIVATIONS: Activation[] = ['auto', 'force', 'off'];

function normaliserEvenement(def: EvenementDef, brut: unknown): EvenementConfig {
  const base = configParDefaut(def);
  if (!brut || typeof brut !== 'object') return base;
  const valeur = brut as Partial<EvenementConfig> & { actif?: unknown };
  const periodes = Array.isArray(valeur.periodes)
    ? valeur.periodes.filter((p) => p && ISO.test(p.debut) && ISO.test(p.fin) && p.fin >= p.debut)
    : base.periodes;
  const message = typeof valeur.message === 'string' ? valeur.message.trim() : '';
  return {
    activation: ACTIVATIONS.includes(valeur.activation as Activation)
      ? (valeur.activation as Activation)
      : valeur.actif === false
        ? 'off'
        : base.activation,
    effet: typeof valeur.effet === 'boolean' ? valeur.effet : base.effet,
    quantite: Math.round(borne(valeur.quantite, QUANTITE.min, QUANTITE.max, base.quantite)),
    vitesse: borne(valeur.vitesse, VITESSE.min, VITESSE.max, base.vitesse),
    opacite: Math.round(borne(valeur.opacite, OPACITE.min, OPACITE.max, base.opacite)),
    intensite: Math.round(borne(valeur.intensite, INTENSITE.min, INTENSITE.max, base.intensite)),
    principale: typeof valeur.principale === 'string' && HEX.test(valeur.principale) ? valeur.principale : base.principale,
    accent: typeof valeur.accent === 'string' && HEX.test(valeur.accent) ? valeur.accent : base.accent,
    message: message && !ANCIENS_MESSAGES.has(message) ? message.slice(0, 160) : base.message,
    ...(def.regle === 'fixe'
      ? {
          debut: typeof valeur.debut === 'string' && MMJJ.test(valeur.debut) ? valeur.debut : base.debut,
          fin: typeof valeur.fin === 'string' && MMJJ.test(valeur.fin) ? valeur.fin : base.fin
        }
      : {}),
    ...(def.regle === 'annuel' || def.regle === 'promo' ? { periodes } : {})
  };
}

export function normaliserConfig(brut: unknown): ThemeConfig {
  const valeur = (brut && typeof brut === 'object' ? brut : {}) as { mode?: unknown; effets?: unknown; evenements?: Record<string, unknown> };
  const evenements = valeur.evenements && typeof valeur.evenements === 'object' ? valeur.evenements : {};
  return {
    mode: valeur.mode === 'principal' ? 'principal' : 'evenementiel',
    effets: typeof valeur.effets === 'boolean' ? valeur.effets : true,
    evenements: Object.fromEntries(EVENEMENTS.map((def) => [def.id, normaliserEvenement(def, evenements[def.id])]))
  };
}

export function jourAbidjan(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: FUSEAU, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
  const lire = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return { annee: lire('year'), mois: lire('month'), jour: lire('day') };
}

function numeroJour(annee: number, mois: number, jour: number) {
  return Math.floor(Date.UTC(annee, mois - 1, jour) / JOUR_MS);
}

function depuisIso(iso: string) {
  const [annee, mois, jour] = iso.split('-').map(Number);
  return numeroJour(annee, mois, jour);
}

function versIso(numero: number) {
  return new Date(numero * JOUR_MS).toISOString().slice(0, 10);
}

export function datePaques(annee: number) {
  const a = annee % 19;
  const b = Math.floor(annee / 100);
  const c = annee % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mois = Math.floor((h + l - 7 * m + 114) / 31);
  const jour = ((h + l - 7 * m + 114) % 31) + 1;
  return { mois, jour };
}

export function periodePaques(annee: number): Periode {
  const { mois, jour } = datePaques(annee);
  const paques = numeroJour(annee, mois, jour);
  return { debut: versIso(paques - PAQUES_FENETRE.avant), fin: versIso(paques + PAQUES_FENETRE.apres) };
}

function periodeCourante(def: EvenementDef, cfg: EvenementConfig, aujourdhui: number, annee: number) {
  const contient = (debut: number, fin: number) => (aujourdhui >= debut && aujourdhui <= fin ? { debut, fin } : null);

  if (def.regle === 'fixe') {
    const [dm, dj] = (cfg.debut ?? def.debut ?? '01-01').split('-').map(Number);
    const [fm, fj] = (cfg.fin ?? def.fin ?? '01-01').split('-').map(Number);
    const memeAnnee = dm * 100 + dj <= fm * 100 + fj;
    for (const a of [annee - 1, annee]) {
      const trouve = contient(numeroJour(a, dm, dj), numeroJour(memeAnnee ? a : a + 1, fm, fj));
      if (trouve) return trouve;
    }
    return null;
  }

  if (def.regle === 'paques') {
    const periode = periodePaques(annee);
    return contient(depuisIso(periode.debut), depuisIso(periode.fin));
  }

  for (const periode of cfg.periodes ?? []) {
    const trouve = contient(depuisIso(periode.debut), depuisIso(periode.fin));
    if (trouve) return trouve;
  }
  return null;
}

export function melanger(hex: string, pourcentage: number) {
  const n = parseInt(hex.slice(1), 16);
  const part = pourcentage / 100;
  const canal = (valeur: number) => Math.round(valeur * part + 255 * (1 - part)).toString(16).padStart(2, '0');
  return `#${canal((n >> 16) & 255)}${canal((n >> 8) & 255)}${canal(n & 255)}`;
}

export function construireTheme(def: EvenementDef, cfg: EvenementConfig, effetsGlobaux: boolean): ThemeActif {
  return {
    id: def.id,
    nom: def.nom,
    principale: cfg.principale,
    accent: cfg.accent,
    message: cfg.message,
    effet: effetsGlobaux && cfg.effet ? def.effet : null,
    quantite: cfg.quantite,
    vitesse: cfg.vitesse,
    opacite: cfg.opacite,
    intensite: cfg.intensite,
    fond: `linear-gradient(135deg, ${melanger(cfg.principale, cfg.intensite)} 0%, ${melanger(cfg.accent, cfg.intensite)} 100%)`
  };
}

export function resoudreTheme(config: ThemeConfig, date = new Date()): ThemeActif | null {
  if (config.mode === 'principal') return null;

  const force = EVENEMENTS.find((def) => config.evenements[def.id]?.activation === 'force');
  if (force) return construireTheme(force, config.evenements[force.id], config.effets);

  const { annee, mois, jour } = jourAbidjan(date);
  const aujourdhui = numeroJour(annee, mois, jour);
  let meilleur: { def: EvenementDef; cfg: EvenementConfig; duree: number; promo: boolean } | null = null;

  for (const def of EVENEMENTS) {
    const cfg = config.evenements[def.id] ?? configParDefaut(def);
    if (cfg.activation !== 'auto') continue;
    const periode = periodeCourante(def, cfg, aujourdhui, annee);
    if (!periode) continue;
    const candidat = { def, cfg, duree: periode.fin - periode.debut + 1, promo: def.regle === 'promo' };
    if (
      !meilleur ||
      (candidat.promo && !meilleur.promo) ||
      (candidat.promo === meilleur.promo && candidat.duree < meilleur.duree)
    ) {
      meilleur = candidat;
    }
  }

  return meilleur ? construireTheme(meilleur.def, meilleur.cfg, config.effets) : null;
}

export function alertesDates(config: ThemeConfig, date = new Date()): string[] {
  const { annee, mois, jour } = jourAbidjan(date);
  const aujourdhui = numeroJour(annee, mois, jour);
  return EVENEMENTS.filter((def) => def.regle === 'annuel')
    .filter((def) => {
      const cfg = config.evenements[def.id];
      return config.mode === 'evenementiel' && cfg?.activation === 'auto' && !(cfg.periodes ?? []).some((periode) => depuisIso(periode.fin) >= aujourdhui);
    })
    .map((def) => `${def.nom} : aucune date à venir. Saisissez les dates de ${annee} ou ${annee + 1}.`);
}
