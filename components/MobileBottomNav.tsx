'use client';

import { BadgePercent, Flame, Home, LayoutGrid, ShoppingBag, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useCart } from './CartProvider';

const items = [
  { cle: 'accueil', href: '/', label: 'Accueil', icon: Home },
  { cle: 'nouveautes', href: '/#nouveautes', label: 'Nouveautés', icon: Sparkles },
  { cle: 'panier', href: '/panier', label: 'Panier', icon: ShoppingBag },
  { cle: 'top-ventes', href: '/#meilleures-ventes', label: 'Top ventes', icon: Flame },
  { cle: 'promo', href: '/#promo', label: 'Promo', icon: BadgePercent },
  { cle: 'catalogue', href: '/#catalogue', label: 'Catalogue', icon: LayoutGrid }
];

export function MobileBottomNav() {
  const pathname = usePathname();
  const { count } = useCart();
  const [actif, setActif] = useState('accueil');

  useEffect(() => {
    function depuisUrl() {
      if (pathname.startsWith('/panier')) return setActif('panier');
      const hash = window.location.hash;
      if (hash === '#nouveautes') return setActif('nouveautes');
      if (hash === '#meilleures-ventes') return setActif('top-ventes');
      if (hash === '#catalogue') return setActif('catalogue');
      if (hash === '#promo') return setActif('promo');
      if (pathname === '/') return setActif('accueil');
      setActif('');
    }
    depuisUrl();
    window.addEventListener('hashchange', depuisUrl);
    return () => window.removeEventListener('hashchange', depuisUrl);
  }, [pathname]);

  if (pathname.startsWith('/equipe')) return null;

  return (
    <>
      <div className="h-24 md:hidden" aria-hidden="true" />
      <nav
        aria-label="Navigation principale mobile"
        className="barre-principale fixed inset-x-3 bottom-3 z-40 flex items-end justify-between rounded-full px-3 pb-2 pt-2 shadow-2xl shadow-[#1C1030]/50 ring-1 ring-white/10 md:hidden"
        style={{ paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom) / 2)' }}
      >
        {items.map((item) => {
          const Icon = item.icon;
          const estActif = actif === item.cle;
          const badge = item.cle === 'panier' ? count : 0;
          return (
            <Link
              key={item.cle}
              href={item.href}
              onClick={() => setActif(item.cle)}
              aria-label={item.cle === 'panier' ? `Panier, ${count} article${count > 1 ? 's' : ''}` : item.label}
              className="flex flex-1 flex-col items-center gap-0.5"
            >
              <span
                className={`relative flex items-center justify-center rounded-full transition-all duration-300 ${
                  estActif
                    ? '-mt-7 h-14 w-14 bg-[#B0125B] shadow-xl shadow-[#B0125B]/50 ring-4 ring-[#FFD23F]'
                    : 'h-9 w-9'
                }`}
              >
                <Icon size={estActif ? 24 : 19} className={estActif ? 'text-[#FFD23F]' : 'text-white/75'} />
                {badge ? (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FFD23F] px-1 text-[10px] font-black text-[#1C1030] ring-2 ring-white">
                    {badge}
                  </span>
                ) : null}
              </span>
              <span className={`text-[10px] transition-all ${estActif ? 'font-black text-[#FFD23F]' : 'font-bold text-white/75'}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
