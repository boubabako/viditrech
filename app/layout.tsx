import type { Metadata, Viewport } from 'next';
import { Bodoni_Moda, Jost } from 'next/font/google';
import { CartProvider } from '@/components/CartProvider';
import { LoaderGlobal } from '@/components/LoaderGlobal';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { ScrollNavigator } from '@/components/ScrollNavigator';
import { ServiceWorkerRegistration } from '@/components/ServiceWorkerRegistration';
import { ThemeLayer } from '@/components/ThemeLayer';
import './globals.css';

const bodoni = Bodoni_Moda({
  subsets: ['latin'],
  variable: '--font-bodoni'
});

const jost = Jost({
  subsets: ['latin'],
  variable: '--font-jost'
});

export const metadata: Metadata = {
  title: {
    default: 'VIDITRECH',
    template: '%s · VIDITRECH'
  },
  description: 'VIDITRECH — Boutique en ligne, caisse et gestion de stock',
  manifest: '/manifest.webmanifest'
};

export const viewport: Viewport = {
  themeColor: '#B0125B',
  width: 'device-width',
  initialScale: 1
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${bodoni.variable} ${jost.variable}`}>
      <body><CartProvider><ThemeLayer>{children}</ThemeLayer><LoaderGlobal /><MobileBottomNav /><ScrollNavigator /><ServiceWorkerRegistration /></CartProvider></body>
    </html>
  );
}
