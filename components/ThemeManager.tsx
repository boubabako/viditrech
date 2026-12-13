'use client';

import { CalendarDays, ChevronDown, Eye, FlaskConical, Plus, RotateCcw, Save, Sparkles, Trash2, TriangleAlert } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useConfirmation } from './Confirmation';
import { useMemo, useState } from 'react';
import {
  alertesDates,
  CLE_APERCU,
  configGlobaleParDefaut,
  configParDefaut,
  construireTheme,
  EVENEMENTS,
  INTENSITE,
  jourAbidjan,
  OPACITE,
  periodePaques,
  PREFIXE_VOEU,
  QUANTITE,
  resoudreTheme,
  VITESSE,
  type Activation,
  type EvenementConfig,
  type EvenementDef,
  type ThemeActif,
  type ThemeConfig
} from '@/lib/themes';

const ANNEE_BISSEXTILE = 2028;

const EFFETS: Record<string, string> = {
  neige: 'Petites boules de neige',
  feux: 'Feux d’artifice',
  coeurs: 'Cœurs qui descendent',
  fleurs: 'Fleurs',
  oeufs: 'Œufs colorés',
  croissants: 'Croissants de lune',
  moutons: 'Petits moutons',
  feuilles: 'Feuilles',
  cravates: 'Cravates',
  confettis: 'Confettis orange, blanc, vert',
  crayons: 'Crayons',
  halloween: 'Chauves-souris, fantômes, araignée',
  rubans: 'Rubans',
  etiquettes: 'Étiquettes',
  moustaches: 'Moustaches'
};

function formatJour(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Abidjan' });
}

function formatJourMois(mmjj?: string) {
  return mmjj ? new Date(`${ANNEE_BISSEXTILE}-${mmjj}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' }) : '';
}

function ouvrirApercu(theme: ThemeActif) {
  localStorage.setItem(CLE_APERCU, JSON.stringify(theme));
  window.open('/?apercu=1', '_blank', 'noopener');
}

function Interrupteur({ actif, onChange, libelle }: { actif: boolean; onChange: (valeur: boolean) => void; libelle: string }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-3 text-sm font-bold text-[#1C1030]">
      <button
        type="button"
        role="switch"
        aria-checked={actif}
        onClick={() => onChange(!actif)}
        className={`relative h-7 w-12 rounded-full transition ${actif ? 'bg-[#18803A]' : 'bg-[#E6DFEA]'}`}
      >
        <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${actif ? 'left-6' : 'left-1'}`} />
      </button>
      {libelle} : {actif ? 'oui' : 'non'}
    </label>
  );
}

const ACTIVATIONS: Array<{ valeur: Activation; libelle: string }> = [
  { valeur: 'auto', libelle: 'Automatique (selon les dates)' },
  { valeur: 'force', libelle: 'Activé maintenant' },
  { valeur: 'off', libelle: 'Désactivé' }
];

function ChoixActivation({ valeur, onChange }: { valeur: Activation; onChange: (valeur: Activation) => void }) {
  return (
    <div>
      <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-[#635975]">Activation du thème</span>
      <div className="inline-flex flex-wrap gap-1 rounded-2xl bg-[#F6F2F8] p-1" role="radiogroup">
        {ACTIVATIONS.map((option) => (
          <button
            key={option.valeur}
            type="button"
            role="radio"
            aria-checked={valeur === option.valeur}
            onClick={() => onChange(option.valeur)}
            className={`rounded-xl px-3 py-2 text-sm font-bold transition ${
              valeur === option.valeur
                ? option.valeur === 'off'
                  ? 'bg-[#C62828] text-white'
                  : option.valeur === 'force'
                    ? 'bg-[#18803A] text-white'
                    : 'bg-white text-[#1C1030] shadow'
                : 'text-[#635975] hover:text-[#1C1030]'
            }`}
          >
            {option.libelle}
          </button>
        ))}
      </div>
    </div>
  );
}

function Curseur({ libelle, valeur, min, max, pas = 1, suffixe = '', aide, onChange }: { libelle: string; valeur: number; min: number; max: number; pas?: number; suffixe?: string; aide?: string; onChange: (valeur: number) => void }) {
  return (
    <label className="block">
      <span className="mb-1 flex items-center justify-between text-xs font-bold uppercase tracking-wide text-[#635975]">
        {libelle}
        <span className="rounded-full bg-[#F6F2F8] px-2 py-0.5 text-[#1C1030]">{valeur}{suffixe}</span>
      </span>
      <input type="range" className="w-full accent-[#B0125B]" min={min} max={max} step={pas} value={valeur} onChange={(event) => onChange(Number(event.target.value))} />
      {aide ? <span className="mt-1 block text-xs text-[#635975]">{aide}</span> : null}
    </label>
  );
}

function Periodes({ cfg, onChange }: { cfg: EvenementConfig; onChange: (patch: Partial<EvenementConfig>) => void }) {
  const periodes = cfg.periodes ?? [];
  const maj = (index: number, cle: 'debut' | 'fin', valeur: string) =>
    onChange({ periodes: periodes.map((periode, position) => (position === index ? { ...periode, [cle]: valeur } : periode)) });

  return (
    <div className="space-y-2">
      {periodes.map((periode, index) => (
        <div key={index} className="flex flex-wrap items-end gap-2">
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-[#635975]">Du</span>
            <input type="date" className="champ py-2" value={periode.debut} onChange={(event) => maj(index, 'debut', event.target.value)} />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-[#635975]">Au</span>
            <input type="date" className="champ py-2" value={periode.fin} min={periode.debut} onChange={(event) => maj(index, 'fin', event.target.value)} />
          </label>
          <button type="button" className="bouton bouton-clair px-3 py-2" onClick={() => onChange({ periodes: periodes.filter((_, position) => position !== index) })} aria-label="Supprimer la période">
            <Trash2 size={15} />
          </button>
        </div>
      ))}
      <button
        type="button"
        className="bouton bouton-clair px-3 py-2 text-sm"
        onClick={() => {
          const jour = new Date().toISOString().slice(0, 10);
          onChange({ periodes: [...periodes, { debut: jour, fin: jour }] });
        }}
      >
        <Plus size={15} /> Ajouter une période
      </button>
    </div>
  );
}

function CarteEvenement({ def, cfg, effetsGlobaux, actuel, onChange }: { def: EvenementDef; cfg: EvenementConfig; effetsGlobaux: boolean; actuel: boolean; onChange: (patch: Partial<EvenementConfig>) => void }) {
  const annee = jourAbidjan().annee;
  const paques = def.regle === 'paques' ? periodePaques(annee) : null;
  const resume =
    def.regle === 'fixe'
      ? `Du ${formatJourMois(cfg.debut)} au ${formatJourMois(cfg.fin)}, chaque année`
      : paques
        ? `Calcul automatique : du ${formatJour(paques.debut)} au ${formatJour(paques.fin)}`
        : (cfg.periodes ?? []).length
          ? (cfg.periodes ?? []).map((periode) => `${formatJour(periode.debut)} → ${formatJour(periode.fin)}`).join(' · ')
          : 'Aucune date saisie';

  return (
    <details className={`group rounded-3xl border-2 bg-white p-5 transition ${actuel ? 'border-[#B0125B]' : 'border-[#E6DFEA]'} ${cfg.activation === 'off' ? 'opacity-60' : ''}`}>
      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-4">
        <span className="h-10 w-10 shrink-0 rounded-2xl shadow-inner" style={{ background: `linear-gradient(135deg, ${cfg.principale}, ${cfg.accent})` }} />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2 font-bold text-[#1C1030]">
            {def.nom}
            {actuel ? <span className="badge bg-[#B0125B] text-white">En cours</span> : null}
            {cfg.activation === 'off' ? <span className="badge bg-[#FDEAEA] text-[#C62828]">Désactivé</span> : null}
            {cfg.activation === 'force' ? <span className="badge bg-[#E2F4E9] text-[#18803A]">Activé maintenant</span> : null}
          </span>
          <span className="block text-sm text-[#635975]">{resume} · {EFFETS[def.effet]}</span>
        </span>
        <ChevronDown size={18} className="text-[#635975] transition group-open:rotate-180" />
      </summary>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="space-y-5">
          <ChoixActivation valeur={cfg.activation} onChange={(activation) => onChange({ activation })} />
          {cfg.activation === 'force' ? (
            <p className="text-xs text-[#635975]">Ce thème s’affiche tout de suite, quelles que soient ses dates, tant que vous ne le repassez pas en automatique.</p>
          ) : null}
          <Interrupteur libelle="Effet animé" actif={cfg.effet} onChange={(effet) => onChange({ effet })} />
          {!effetsGlobaux ? <p className="text-xs font-semibold text-[#C62828]">Les effets sont coupés par l’interrupteur général.</p> : null}

          <Curseur libelle="Quantité" valeur={cfg.quantite} min={QUANTITE.min} max={QUANTITE.max} onChange={(quantite) => onChange({ quantite })}
            aide={def.effet === 'halloween' ? `Environ ${Math.max(2, Math.round(cfg.quantite / 4))} chauves-souris. Moitié sur mobile.` : def.effet === 'feux' ? 'Étincelles par feu d’artifice. Les feux restent espacés.' : `Moitié sur mobile (${Math.max(3, Math.round(cfg.quantite / 2))}).`} />
          <Curseur libelle="Vitesse" valeur={cfg.vitesse} min={VITESSE.min} max={VITESSE.max} pas={0.1} suffixe="×" onChange={(vitesse) => onChange({ vitesse })} />
          <Curseur libelle="Opacité des effets" valeur={cfg.opacite} min={OPACITE.min} max={OPACITE.max} suffixe=" %" onChange={(opacite) => onChange({ opacite })} />
          <Curseur libelle="Intensité du fond" valeur={cfg.intensite} min={INTENSITE.min} max={INTENSITE.max} suffixe=" %" onChange={(intensite) => onChange({ intensite })} />
          <div className="h-10 rounded-2xl border border-[#E6DFEA]" style={{ background: construireTheme(def, cfg, false).fond }} aria-label="Aperçu du fond" />
        </div>

        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <label className="block">
              <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[#635975]">Couleur principale</span>
              <input type="color" className="champ h-12 p-1" value={cfg.principale} onChange={(event) => onChange({ principale: event.target.value.toUpperCase() })} />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[#635975]">Couleur d’accent</span>
              <input type="color" className="champ h-12 p-1" value={cfg.accent} onChange={(event) => onChange({ accent: event.target.value.toUpperCase() })} />
            </label>
          </div>

          <div>
            <span className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#635975]"><CalendarDays size={14} /> Dates</span>
            {def.regle === 'fixe' ? (
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1 block text-xs font-bold text-[#635975]">Du (chaque année)</span>
                  <input type="date" className="champ py-2" value={`${ANNEE_BISSEXTILE}-${cfg.debut}`} min={`${ANNEE_BISSEXTILE}-01-01`} max={`${ANNEE_BISSEXTILE}-12-31`} onChange={(event) => event.target.value && onChange({ debut: event.target.value.slice(5) })} />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-bold text-[#635975]">Au (chaque année)</span>
                  <input type="date" className="champ py-2" value={`${ANNEE_BISSEXTILE}-${cfg.fin}`} min={`${ANNEE_BISSEXTILE}-01-01`} max={`${ANNEE_BISSEXTILE}-12-31`} onChange={(event) => event.target.value && onChange({ fin: event.target.value.slice(5) })} />
                </label>
              </div>
            ) : paques ? (
              <p className="rounded-2xl bg-[#F6F2F8] px-4 py-3 text-sm text-[#1C1030]">
                Date calculée automatiquement chaque année (du jeudi au lundi de Pâques). Cette année : du {formatJour(paques.debut)} au {formatJour(paques.fin)}.
              </p>
            ) : (
              <>
                {def.regle === 'annuel' ? (
                  <p className="mb-3 text-xs text-[#635975]">Date mobile à saisir chaque année, à confirmer selon l’annonce officielle.</p>
                ) : (
                  <p className="mb-3 text-xs text-[#635975]">Une promotion datée est prioritaire sur tous les autres événements.</p>
                )}
                <Periodes cfg={cfg} onChange={onChange} />
              </>
            )}
          </div>

          <label className="block">
            <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-[#635975]">Vœu (suite de « {PREFIXE_VOEU} »)</span>
            <input className="champ" maxLength={160} value={cfg.message} onChange={(event) => onChange({ message: event.target.value })} />
            <span className="mt-2 block rounded-xl bg-[#F6F2F8] px-3 py-2 text-xs font-extrabold uppercase tracking-[0.2em] text-[#635975]">
              {PREFIXE_VOEU} <span style={{ color: cfg.principale }}>{cfg.message}</span>
            </span>
          </label>

          <div className="flex flex-wrap gap-3">
            <button type="button" className="bouton bouton-secondaire" onClick={() => ouvrirApercu(construireTheme(def, cfg, effetsGlobaux))}>
              <Eye size={16} /> Aperçu
            </button>
            <button type="button" className="bouton bouton-clair" onClick={() => onChange(configParDefaut(def))}>
              <RotateCcw size={16} /> Valeurs par défaut
            </button>
          </div>
        </div>
      </div>
    </details>
  );
}

export function ThemeManager({ configInitiale }: { configInitiale: ThemeConfig }) {
  const router = useRouter();
  const [config, setConfig] = useState<ThemeConfig>(configInitiale);
  const [dateTest, setDateTest] = useState('');
  const [message, setMessage] = useState<{ type: 'ok' | 'erreur'; texte: string } | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const [modifie, setModifie] = useState(false);
  const { confirmer, modal } = useConfirmation();

  const actuel = useMemo(() => resoudreTheme(config), [config]);
  const alertes = useMemo(() => alertesDates(config), [config]);
  const simule = useMemo(() => (dateTest ? resoudreTheme(config, new Date(`${dateTest}T12:00:00Z`)) : undefined), [config, dateTest]);

  function majEvenement(id: string, patch: Partial<EvenementConfig>) {
    setModifie(true);
    setConfig((precedent) => {
      const evenements = { ...precedent.evenements, [id]: { ...precedent.evenements[id], ...patch } };
      if (patch.activation === 'force') {
        for (const cle of Object.keys(evenements)) {
          if (cle !== id && evenements[cle].activation === 'force') evenements[cle] = { ...evenements[cle], activation: 'auto' };
        }
      }
      return { ...precedent, evenements };
    });
  }

  async function enregistrer() {
    setEnvoi(true);
    setMessage(null);
    try {
      const reponse = await fetch('/api/admin/theme', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });
      const data = await reponse.json().catch(() => ({}));
      if (!reponse.ok) throw new Error(data.erreur ?? 'Enregistrement impossible');
      setConfig(data.config);
      setModifie(false);
      setMessage({ type: 'ok', texte: 'Paramètres publiés : le site se met à jour au prochain chargement. Le changement est enregistré dans l’audit.' });
      router.refresh();
    } catch (error) {
      setMessage({ type: 'erreur', texte: error instanceof Error ? error.message : 'Enregistrement impossible' });
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="space-y-6">
      {modal}
      <section className="carte p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-3 font-[family-name:var(--font-bodoni)] text-3xl text-[#1C1030]">
              <span className="rounded-2xl bg-[#B0125B] p-2 text-white"><Sparkles size={20} /></span>
              Réglages généraux
            </h2>
            <p className="mt-2 text-sm text-[#635975]">
              Affiché aujourd’hui : <strong className="text-[#1C1030]">{actuel ? actuel.nom : 'thème principal VIDITRECH'}</strong>
            </p>
          </div>
          <Interrupteur libelle="Effets animés" actif={config.effets} onChange={(effets) => { setModifie(true); setConfig({ ...config, effets }); }} />
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2" role="radiogroup" aria-label="Thème appliqué">
          {[
            { valeur: 'principal' as const, titre: 'Thème principal', texte: 'Les couleurs VIDITRECH (fuchsia et jaune) toute l’année, sans événement ni effet.', fond: 'linear-gradient(135deg, #B0125B, #FFD23F)' },
            { valeur: 'evenementiel' as const, titre: 'Thèmes événementiels', texte: 'Le site prend les couleurs, le vœu et l’effet de l’événement du calendrier ci-dessous.', fond: 'linear-gradient(135deg, #B4232A, #4F9BE0, #0F7A72, #8A5A1F)' }
          ].map((option) => (
            <button
              key={option.valeur}
              type="button"
              role="radio"
              aria-checked={config.mode === option.valeur}
              onClick={() => { setModifie(true); setConfig({ ...config, mode: option.valeur }); }}
              className={`flex items-start gap-4 rounded-3xl border-2 p-5 text-left transition ${config.mode === option.valeur ? 'border-[#B0125B] bg-[#B0125B]/5' : 'border-[#E6DFEA] bg-white hover:border-[#B0125B]/40'}`}
            >
              <span className="h-12 w-12 shrink-0 rounded-2xl" style={{ background: option.fond }} />
              <span>
                <span className="flex items-center gap-2 font-bold text-[#1C1030]">
                  {option.titre}
                  {config.mode === option.valeur ? <span className="badge bg-[#B0125B] text-white">Appliqué</span> : null}
                </span>
                <span className="mt-1 block text-sm text-[#635975]">{option.texte}</span>
              </span>
            </button>
          ))}
        </div>

        {alertes.length ? (
          <div className="mt-5 space-y-2">
            {alertes.map((alerte) => (
              <p key={alerte} className="flex items-center gap-2 rounded-2xl bg-[#FFF4D6] px-4 py-3 text-sm font-semibold text-[#8A5A1F]">
                <TriangleAlert size={16} /> {alerte}
              </p>
            ))}
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap items-end gap-3 rounded-2xl bg-[#F6F2F8] p-4">
          <label className="block">
            <span className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#635975]"><FlaskConical size={14} /> Tester une date</span>
            <input type="date" className="champ py-2" value={dateTest} onChange={(event) => setDateTest(event.target.value)} />
          </label>
          {simule !== undefined ? (
            <>
              <p className="pb-2 text-sm text-[#1C1030]">
                Ce jour-là : <strong>{simule ? simule.nom : 'thème normal'}</strong>
              </p>
              {simule ? (
                <button type="button" className="bouton bouton-clair px-3 py-2 text-sm" onClick={() => ouvrirApercu(simule)}>
                  <Eye size={15} /> Aperçu de ce jour
                </button>
              ) : null}
            </>
          ) : null}
        </div>

        {modifie ? (
          <p className="mt-5 flex items-center gap-2 rounded-2xl bg-[#FFF4D6] px-4 py-3 text-sm font-bold text-[#8A5A1F]">
            <TriangleAlert size={16} /> Modifications non publiées : elles ne s’affichent pas encore sur le site. Cliquez sur « Enregistrer et publier ».
          </p>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className={`bouton ${modifie ? 'animate-glow' : ''}`} onClick={enregistrer} disabled={envoi}>
            <Save size={16} /> {envoi ? 'Publication…' : 'Enregistrer et publier'}
          </button>
          <button
            type="button"
            className="bouton bouton-clair"
            onClick={async () => {
              if (await confirmer('Valeurs par défaut', 'Remettre tous les événements à leurs valeurs par défaut ? (non publié tant que vous n’enregistrez pas)')) {
                setModifie(true);
                setConfig(configGlobaleParDefaut());
              }
            }}
          >
            <RotateCcw size={16} /> Tout remettre par défaut
          </button>
        </div>
        {message ? (
          <p className={`mt-4 rounded-xl px-4 py-3 text-sm font-semibold ${message.type === 'ok' ? 'bg-green-50 text-[#18803A]' : 'bg-red-50 text-[#C62828]'}`}>{message.texte}</p>
        ) : null}
      </section>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 font-[family-name:var(--font-bodoni)] text-3xl text-[#1C1030]">
          <CalendarDays size={22} className="text-[#B0125B]" /> Calendrier des événements
        </h2>
        <p className="text-sm text-[#635975]">
          Chaque thème peut être automatique (selon ses dates), activé maintenant ou désactivé. En cas de chevauchement, la période la plus courte l’emporte. Fuseau horaire : Abidjan.
        </p>
        {config.mode === 'principal' ? (
          <p className="flex items-center gap-2 rounded-2xl bg-[#FFF4D6] px-4 py-3 text-sm font-semibold text-[#8A5A1F]">
            <TriangleAlert size={16} /> Le thème principal est appliqué : aucun thème événementiel ne s’affiche tant que vous ne choisissez pas « Thèmes événementiels ».
          </p>
        ) : null}
        {EVENEMENTS.map((def) => (
          <CarteEvenement
            key={def.id}
            def={def}
            cfg={config.evenements[def.id]}
            effetsGlobaux={config.effets}
            actuel={actuel?.id === def.id}
            onChange={(patch) => majEvenement(def.id, patch)}
          />
        ))}
      </section>
    </div>
  );
}
