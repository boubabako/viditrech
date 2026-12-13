import { CartPage } from '@/components/CartPage';
import { PublicNav } from '@/components/PublicNav';

export default function PanierPage() {
  return (
    <main className="min-h-screen">
      <PublicNav />
      <section className="mx-auto w-full max-w-5xl px-5 pb-16">
        <CartPage />
      </section>
    </main>
  );
}
