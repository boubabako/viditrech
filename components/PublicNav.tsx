'use client';

import { ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useCart } from './CartProvider';
import { LogoMark } from './Logo';

export function PublicNav() {
  const { count } = useCart();
  const [defile, setDefile] = useState(false);

  useEffect(() => {
    const maj = () => setDefile(window.scrollY > 12);
    maj();
    window.addEventListener('scroll', maj, { passive: true });
    return () => window.removeEventListener('scroll', maj);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        defile ? 'shadow-[0_8px_30px_-20px_rgba(28,16,48,0.35)] backdrop-blur-md' : ''
      }`}
    >
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-4">
        <a href="/" className="flex items-center gap-3">
          <LogoMark size={40} />
          <span className="font-[family-name:var(--font-bodoni)] text-2xl font-bold tracking-wide text-[#1C1030]">
            VIDITRECH
          </span>
        </a>
        <nav className="flex items-center gap-3 text-sm font-semibold">
          <Link href="/#catalogue" className="hidden rounded-full px-3 py-2 transition hover:bg-[#B0125B]/10 hover:text-[#B0125B] sm:block">
            Catalogue
          </Link>
          <Link href="/panier" className="hidden items-center gap-2 rounded-full bg-[#1C1030] px-4 py-2.5 text-white transition hover:bg-[#B0125B] md:inline-flex">
            <ShoppingBag size={16} />
            Panier · {count}
          </Link>
        </nav>
      </div>
    </header>
  );
}
