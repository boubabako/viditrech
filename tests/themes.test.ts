import { describe, expect, it } from 'vitest';
import {
  alertesDates,
  configGlobaleParDefaut,
  datePaques,
  EVENEMENTS,
  melanger,
  normaliserConfig,
  resoudreTheme,
  type ThemeConfig
} from '@/lib/themes';

function le(iso: string) {
  return new Date(`${iso}T12:00:00Z`);
}

function avec(modif: (config: ThemeConfig) => void) {
  const config = configGlobaleParDefaut();
  modif(config);
  return config;
}

describe('Thèmes événementiels', () => {
  it.each([
    ['2026-12-10', 'noel', 'neige'],
    ['2026-12-30', 'saint-sylvestre', 'feux'],
    ['2027-01-03', 'nouvel-an', 'feux'],
    ['2026-02-10', 'saint-valentin', 'coeurs'],
    ['2026-03-05', 'femmes', 'fleurs'],
    ['2026-04-05', 'paques', 'oeufs'],
    ['2027-03-10', 'aid', 'croissants'],
    ['2027-05-16', 'tabaski', 'moutons'],
    ['2026-05-01', 'travail', 'feuilles'],
    ['2026-05-27', 'meres', 'coeurs'],
    ['2026-06-18', 'peres', 'cravates'],
    ['2026-08-07', 'independance', 'confettis'],
    ['2026-09-05', 'rentree', 'crayons'],
    ['2026-10-30', 'halloween', 'halloween'],
    ['2026-10-05', 'octobre-rose', 'rubans'],
    ['2026-11-25', 'black-friday', 'etiquettes'],
    ['2026-11-05', 'novembre-bleu', 'moustaches']
  ])('le %s active le thème %s avec l’effet %s', (date, id, effet) => {
    const theme = resoudreTheme(configGlobaleParDefaut(), le(date));
    expect(theme?.id).toBe(id);
    expect(theme?.effet).toBe(effet);
  });

  it('applique les couleurs demandées pour la Tabaski', () => {
    const theme = resoudreTheme(configGlobaleParDefaut(), le('2027-05-16'));
    expect(theme?.principale).toBe('#8A5A1F');
    expect(theme?.accent).toBe('#2E8B57');
  });

  it('revient au thème normal hors événement', () => {
    expect(resoudreTheme(configGlobaleParDefaut(), le('2026-06-05'))).toBeNull();
  });

  it('calcule Pâques automatiquement', () => {
    expect(datePaques(2026)).toEqual({ mois: 4, jour: 5 });
    expect(datePaques(2027)).toEqual({ mois: 3, jour: 28 });
    expect(resoudreTheme(configGlobaleParDefaut(), le('2027-03-26'))?.id).toBe('paques');
  });

  it('fait gagner la période la plus courte en cas de chevauchement', () => {
    const config = avec((c) => {
      c.evenements.tabaski.periodes = [{ debut: '2026-05-26', fin: '2026-05-28' }];
    });
    expect(resoudreTheme(config, le('2026-05-27'))?.id).toBe('tabaski');
    expect(resoudreTheme(config, le('2026-05-30'))?.id).toBe('meres');
  });

  it('donne la priorité à une promotion datée', () => {
    const config = avec((c) => {
      c.evenements.promo.periodes = [{ debut: '2026-12-01', fin: '2026-12-31' }];
    });
    expect(resoudreTheme(config, le('2026-12-10'))?.id).toBe('promo');
  });

  it('respecte l’interrupteur général et l’effet par événement', () => {
    const sansEffets = avec((c) => {
      c.effets = false;
    });
    const theme = resoudreTheme(sansEffets, le('2026-12-10'));
    expect(theme?.id).toBe('noel');
    expect(theme?.effet).toBeNull();

    const noelSansEffet = avec((c) => {
      c.evenements.noel.effet = false;
    });
    expect(resoudreTheme(noelSansEffet, le('2026-12-10'))?.effet).toBeNull();
  });

  it('ignore un thème désactivé malgré ses dates', () => {
    const config = avec((c) => {
      c.evenements.halloween.activation = 'off';
    });
    expect(resoudreTheme(config, le('2026-10-30'))?.id).toBe('octobre-rose');
  });

  it('affiche un thème activé manuellement en dehors de ses dates', () => {
    const config = avec((c) => {
      c.evenements.tabaski.activation = 'force';
    });
    expect(resoudreTheme(config, le('2026-06-05'))?.id).toBe('tabaski');
    expect(resoudreTheme(config, le('2026-12-10'))?.id).toBe('tabaski');
  });

  it('le thème principal désactive tous les thèmes événementiels', () => {
    const config = avec((c) => {
      c.mode = 'principal';
      c.evenements.tabaski.activation = 'force';
    });
    expect(resoudreTheme(config, le('2026-12-10'))).toBeNull();
    expect(alertesDates(config, le('2027-06-01'))).toEqual([]);
  });

  it('formule le vœu après « VIDITRECH vous souhaite »', () => {
    expect(resoudreTheme(configGlobaleParDefaut(), le('2026-12-10'))?.message).toBe('un joyeux Noël !');
    expect(resoudreTheme(configGlobaleParDefaut(), le('2026-04-05'))?.message).toBe('de joyeuses Pâques !');
    expect(normaliserConfig({ evenements: { noel: { message: 'Joyeux Noël !' } } }).evenements.noel.message).toBe('un joyeux Noël !');
    expect(normaliserConfig({ evenements: { noel: { actif: false } } }).evenements.noel.activation).toBe('off');
  });

  it('utilise le fuseau Africa/Abidjan', () => {
    expect(resoudreTheme(configGlobaleParDefaut(), new Date('2026-12-25T23:30:00Z'))?.id).toBe('noel');
    expect(resoudreTheme(configGlobaleParDefaut(), new Date('2026-12-26T00:30:00Z'))?.id).toBe('saint-sylvestre');
  });

  it('alerte quand les dates de l’Aïd ou de la Tabaski sont passées', () => {
    expect(alertesDates(configGlobaleParDefaut(), le('2026-12-10'))).toEqual([]);
    const alertes = alertesDates(configGlobaleParDefaut(), le('2027-06-01'));
    expect(alertes.some((alerte) => alerte.startsWith('Aïd el-Fitr'))).toBe(true);
    expect(alertes.some((alerte) => alerte.startsWith('Tabaski'))).toBe(true);
  });

  it('mélange la couleur avec du blanc pour le fond', () => {
    expect(melanger('#B0125B', 100)).toBe('#b0125b');
    expect(melanger('#000000', 26)).toBe('#bdbdbd');
    expect(resoudreTheme(configGlobaleParDefaut(), le('2026-12-10'))?.fond).toContain('linear-gradient');
  });

  it('normalise et borne les réglages enregistrés', () => {
    const config = normaliserConfig({
      mode: 'auto',
      evenements: { noel: { quantite: 500, intensite: 2, vitesse: 9, opacite: 5, principale: 'rouge' } }
    });
    expect(config.effets).toBe(true);
    expect(config.evenements.noel.opacite).toBe(20);
    expect(config.evenements.tabaski.opacite).toBe(90);
    expect(config.evenements.noel.quantite).toBe(50);
    expect(config.evenements.noel.intensite).toBe(8);
    expect(config.evenements.noel.vitesse).toBe(2);
    expect(config.evenements.noel.principale).toBe('#B4232A');
    expect(Object.keys(config.evenements)).toHaveLength(EVENEMENTS.length);
  });
});
