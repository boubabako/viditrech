import { z } from 'zod';

export const roleSchema = z.enum(['CAISSIERE', 'PATRON', 'ADMINISTRATEUR']);

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Adresse email invalide').max(254),
  password: z.string().min(1, 'Mot de passe requis').max(200)
});

export const createUserSchema = z.object({
  nom: z.string().trim().min(2, 'Nom trop court').max(120),
  email: z.string().trim().toLowerCase().email('Adresse email invalide').max(254),
  role: roleSchema,
  password: z
    .string()
    .min(12, 'Le mot de passe doit contenir au moins 12 caractères')
    .max(128, 'Mot de passe trop long')
});

export const updateUserSchema = z.object({
  nom: z.string().trim().min(2).max(120).optional(),
  email: z.string().trim().toLowerCase().email().max(254).optional(),
  role: roleSchema.optional(),
  actif: z.boolean().optional(),
  password: z.string().min(12).max(128).optional()
});

const optionalUrl = z
  .union([z.string().trim().url('URL invalide'), z.literal('')])
  .optional()
  .transform((value) => value || undefined);

export const rayonSchema = z.object({
  nom: z.string().trim().min(2).max(80),
  ordre: z.coerce.number().int().min(0).max(9999).default(0),
  actif: z.boolean().default(true)
});

export const varianteInputSchema = z.object({
  taille: z.string().trim().min(1).max(30),
  quantiteStock: z.coerce.number().int().min(0).max(1_000_000)
});

export const couleurInputSchema = z.object({
  nomCouleur: z.string().trim().min(1).max(80),
  codeCouleur: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, 'Couleur hexadécimale invalide').optional().or(z.literal('')).transform((value) => value || undefined),
  imageUrl: optionalUrl,
  ordre: z.coerce.number().int().min(0).max(9999).default(0),
  variantes: z.array(varianteInputSchema).min(1, 'Ajoutez au moins une taille')
});

export const articleSchema = z.object({
  nom: z.string().trim().min(2).max(160),
  description: z.string().trim().max(3000).optional().or(z.literal('')).transform((value) => value || undefined),
  prixVente: z.coerce.number().int().min(0).max(1_000_000_000),
  remisePct: z.coerce.number().int().min(0).max(90).default(0),
  rayonId: z.string().min(1),
  couleurs: z.array(couleurInputSchema).min(1, 'Ajoutez au moins une couleur')
});

export const reapprovisionnementSchema = z.object({
  varianteId: z.string().min(1),
  quantite: z.coerce.number().int().min(1).max(1_000_000)
});

export const telephoneIvoirienSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s.-]/g, ''))
  .transform((value) => (value.startsWith('+225') ? value : `+225${value.replace(/^225/, '')}`))
  .refine((value) => /^\+225\d{10}$/.test(value), 'Téléphone attendu : +225 suivi de 10 chiffres');

export const lignePanierSchema = z.object({
  varianteId: z.string().min(1),
  quantite: z.coerce.number().int().min(1).max(99)
});

export const commandeSchema = z
  .object({
    clientNom: z.string().trim().min(2).max(160),
    clientTelephone: telephoneIvoirienSchema,
    mode: z.enum(['RETRAIT', 'LIVRAISON']),
    adresse: z.string().trim().max(500).optional().or(z.literal('')).transform((value) => value || undefined),
    articles: z.array(lignePanierSchema).min(1, 'Le panier est vide').max(100)
  })
  .superRefine((value, context) => {
    if (value.mode === 'LIVRAISON' && !value.adresse) {
      context.addIssue({
        code: 'custom',
        path: ['adresse'],
        message: 'Adresse requise pour la livraison'
      });
    }
  });

export const scanSchema = z.object({
  token: z.string().trim().min(4).max(200)
});

export const venteSchema = z.discriminatedUnion('mode', [
  z.object({
    mode: z.literal('DIRECTE'),
    articles: z.array(lignePanierSchema).min(1).max(100),
    montantRecu: z.coerce.number().int().min(0).max(1_000_000_000)
  }),
  z.object({
    mode: z.literal('COMMANDE'),
    commandeToken: z.string().trim().min(8).max(200),
    lignesRetirees: z.array(z.string().trim().min(1).max(80)).max(100).optional(),
    articles: z.array(lignePanierSchema).max(100).optional(),
    montantRecu: z.coerce.number().int().min(0).max(1_000_000_000)
  })
]);

export const actionCommandeSchema = z.object({
  action: z.enum(['PREPARER', 'ANNULER', 'ENCAISSER_LIVRAISON', 'RETOURNER'])
});

const couleurHex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Couleur invalide');
const jourMois = z.string().regex(/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, 'Date invalide');
const dateIso = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, 'Date invalide');

export const evenementConfigSchema = z.object({
  activation: z.enum(['auto', 'force', 'off']),
  effet: z.boolean(),
  quantite: z.number().int().min(6).max(50),
  vitesse: z.number().min(0.5).max(2),
  opacite: z.number().int().min(20).max(100),
  intensite: z.number().int().min(8).max(45),
  principale: couleurHex,
  accent: couleurHex,
  message: z.string().trim().min(1, 'Message requis').max(160),
  debut: jourMois.optional(),
  fin: jourMois.optional(),
  periodes: z
    .array(z.object({ debut: dateIso, fin: dateIso }).refine((periode) => periode.fin >= periode.debut, 'La date de fin précède la date de début'))
    .max(20)
    .optional()
});

export const themeConfigSchema = z.object({
  mode: z.enum(['evenementiel', 'principal']),
  effets: z.boolean(),
  evenements: z.record(z.string(), evenementConfigSchema)
});

export const contenuSiteSchema = z.object({
  contenus: z
    .array(
      z.object({
        cle: z.string().trim().regex(/^[a-z0-9_.-]+$/).max(120),
        valeur: z.string().max(10_000)
      })
    )
    .max(100)
});
