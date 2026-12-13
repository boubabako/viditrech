'use client';

import {
  ChartColumn,
  ClipboardList,
  FileText,
  Globe,
  Home,
  Layers,
  Menu,
  PartyPopper,
  ScanLine,
  ShieldCheck,
  Shirt,
  Tags,
  UserCog,
  X,
  type LucideIcon
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { hasPermission, Role, ROLE_LABELS } from '@/lib/permissions';
import { LogoMark } from './Logo';
import { LogoutButton } from './LogoutButton';

const links: Array<{
  href: string;
  label: string;
  icon: LucideIcon;
  permission?: Parameters<typeof hasPermission>[1];
}> = [
  { href: '/equipe', label: 'Accueil', icon: Home },
  { href: '/equipe/caisse', label: 'Caisse', icon: ScanLine, permission: 'CAISSE_ET_COMMANDES' },
  { href: '/equipe/commandes', label: 'Commandes', icon: ClipboardList, permission: 'CAISSE_ET_COMMANDES' },
  { href: '/equipe/articles', label: 'Articles', icon: Shirt, permission: 'ARTICLES_STOCK_ETIQUETTES' },
  { href: '/equipe/etiquettes', label: 'Étiquettes', icon: Tags, permission: 'ARTICLES_STOCK_ETIQUETTES' },
  { href: '/equipe/tableau-de-bord', label: 'Bilan des ventes', icon: ChartColumn, permission: 'TABLEAU_BORD_ET_AUDIT' },
  { href: '/equipe/audit', label: 'Audit', icon: ShieldCheck, permission: 'TABLEAU_BORD_ET_AUDIT' },
  { href: '/equipe/rayons', label: 'Rayons', icon: Layers, permission: 'ADMINISTRATION' },
  { href: '/equipe/contenu', label: 'Contenu', icon: FileText, permission: 'ADMINISTRATION' },
  { href: '/equipe/themes', label: 'Thèmes', icon: PartyPopper, permission: 'ADMINISTRATION' },
  { href: '/equipe/comptes', label: 'Comptes', icon: UserCog, permission: 'ADMINISTRATION' }
];

export function EquipeSidebar({ role, nom }: { role: Role; nom: string }) {
  const pathname = usePathname();
  const [ouvert, setOuvert] = useState(false);
  const visibles = links.filter((link) => !link.permission || hasPermission(role, link.permission));

  useEffect(() => {
    if (!ouvert) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = original;
    };
  }, [ouvert]);

  useEffect(() => setOuvert(false), [pathname]);

  const renderLink = (link: (typeof visibles)[number]) => {
    const Icon = link.icon;
    const actif = link.href === '/equipe' ? pathname === '/equipe' : pathname.startsWith(link.href);
    return (
      <Link
        key={link.href}
        href={link.href}
        className={`group relative flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
          actif
            ? 'lien-actif bg-gradient-to-r from-[#B0125B] to-[#7A0C40] text-white shadow-lg shadow-[#B0125B]/30'
            : 'text-white/70 hover:bg-white/10 hover:text-white'
        }`}
      >
        {actif ? <span className="absolute -left-2 h-8 w-1 rounded-r-full bg-[#FFD23F]" /> : null}
        <Icon size={18} className={actif ? 'text-[#FFD23F]' : 'text-[#FFD23F]/70 transition group-hover:text-[#FFD23F]'} />
        {link.label}
      </Link>
    );
  };

  return (
    <>
      {/* Menu latéral desktop */}
      <aside className="no-print fixed inset-y-0 left-0 z-40 hidden w-[280px] flex-col bg-[#1C1030] barre-principale text-white lg:flex">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#FFD23F] via-[#FF8A00] to-[#B0125B]" />
        <div className="flex items-center gap-3 px-6 py-6">
          <LogoMark size={42} />
          <div>
            <p className="font-[family-name:var(--font-bodoni)] text-xl font-bold tracking-wide">VIDITRECH</p>
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#FFD23F]">Espace équipe</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto px-4 pb-4">
          {visibles.map(renderLink)}
        </nav>

        <div className="space-y-3 border-t border-white/10 px-4 py-5">
          <a
            href="/"
            className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 text-sm font-semibold text-white/85 transition hover:bg-[#FFD23F] hover:text-[#1C1030]"
          >
            <Globe size={18} className="text-[#FFD23F]" />
            Retour au site
          </a>
          <div className="flex items-center justify-between gap-3 px-1">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{nom}</p>
              <p className="text-xs text-white/55">{ROLE_LABELS[role]}</p>
            </div>
          </div>
          <LogoutButton />
        </div>
      </aside>

      {/* Barre mobile avec menu vertical dépliable */}
      {/* Espace réservé sous la barre fixe mobile */}
      <div className="h-[60px] lg:hidden" aria-hidden="true" />

      <div className="barre-principale no-print fixed inset-x-0 top-0 z-40 text-white shadow-xl lg:hidden">
        <div className="h-1 bg-gradient-to-r from-[#FFD23F] via-[#FF8A00] to-[#B0125B]" />
        <div className="flex items-center gap-3 px-4 py-3">
          <button
            type="button"
            onClick={() => setOuvert(!ouvert)}
            className="rounded-full bg-white/10 p-2 transition hover:bg-[#B0125B]"
            aria-label={ouvert ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={ouvert}
          >
            {ouvert ? <X size={18} /> : <Menu size={18} />}
          </button>
          <LogoMark size={30} />
          <p className="font-[family-name:var(--font-bodoni)] text-lg font-bold">VIDITRECH</p>
          <div className="ml-auto flex items-center gap-2">
            <a href="/" className="rounded-full bg-white/10 p-2" aria-label="Retour au site">
              <Globe size={16} />
            </a>
            <LogoutButton compact />
          </div>
        </div>
        {ouvert ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button type="button" aria-label="Fermer le menu" className="absolute inset-0 bg-black/60" onClick={() => setOuvert(false)} />
            <nav className="absolute inset-x-0 top-0 max-h-[85dvh] space-y-1.5 overflow-y-auto rounded-b-3xl bg-[#1C1030] px-4 pb-6 pt-4 shadow-2xl [-webkit-overflow-scrolling:touch]">
              <div className="mb-2 flex items-center justify-between">
                <p className="flex items-center gap-2 font-[family-name:var(--font-bodoni)] text-lg font-bold text-white">
                  <LogoMark size={28} /> Menu
                </p>
                <button
                  type="button"
                  aria-label="Fermer le menu"
                  className="rounded-full bg-white/10 p-2 text-white transition hover:bg-[#B0125B]"
                  onClick={() => setOuvert(false)}
                >
                  <X size={18} />
                </button>
              </div>
              {visibles.map((link) => (
                <span key={link.href} onClick={() => setOuvert(false)}>
                  {renderLink(link)}
                </span>
              ))}
              <p className="px-4 pt-3 text-xs text-white/55">
                {nom} · {ROLE_LABELS[role]}
              </p>
            </nav>
          </div>
        ) : null}
      </div>

      {/* Barre inférieure mobile de l'espace équipe */}
      <div className="h-24 lg:hidden" aria-hidden="true" />
      <nav
        aria-label="Navigation rapide équipe"
        className="barre-principale no-print fixed inset-x-3 bottom-3 z-40 flex items-end justify-center gap-8 rounded-full px-6 pb-2 pt-2 text-white shadow-2xl shadow-[#1C1030]/50 ring-1 ring-white/10 lg:hidden"
        style={{ paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom) / 2)' }}
      >
        <a href="/" aria-label="Retour au site" className="flex flex-col items-center gap-1 rounded-2xl px-2 py-1 text-white/85 transition hover:text-white">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/15">
            <Globe size={21} className="text-[#FFD23F]" />
          </span>
          <span className="text-[10px] font-bold">Site</span>
        </a>
        <button
          type="button"
          onClick={() => setOuvert(!ouvert)}
          aria-label={ouvert ? 'Fermer le menu équipe' : 'Ouvrir le menu équipe'}
          className={`relative -mt-9 flex h-16 w-16 shrink-0 items-center justify-center rounded-full shadow-xl transition-all duration-200 hover:scale-105 active:scale-95 ${
            ouvert ? 'bg-[#FFD23F] ring-4 ring-[#B0125B]' : 'bg-[#B0125B] ring-4 ring-[#FFD23F]'
          }`}
        >
          {ouvert ? <X size={26} className="text-[#1C1030]" /> : <Menu size={26} className="text-[#FFD23F]" />}
        </button>
        <div className="flex flex-col items-center gap-1 rounded-2xl px-2 py-1 text-white/85">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/15">
            <LogoutButton compact />
          </span>
          <span className="text-[10px] font-bold">Quitter</span>
        </div>
      </nav>
    </>
  );
}
