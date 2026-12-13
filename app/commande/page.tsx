import { CheckoutForm } from '@/components/CheckoutForm';
import { PublicNav } from '@/components/PublicNav';

export default function CommandePage() {
  return (
    <main className="min-h-screen">
      <PublicNav />
      <section className="mx-auto w-full max-w-7xl px-5 pb-16">
        <CheckoutForm />
      </section>
    </main>
  );
}
