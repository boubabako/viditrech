export function AccessDenied() {
  return (
    <section className="carte mx-auto max-w-2xl p-8 text-center">
      <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#B0125B]">Accès refusé</p>
      <h1 className="mt-3 font-[family-name:var(--font-bodoni)] text-4xl text-[#1C1030]">
        Cette page n’est pas disponible pour votre rôle.
      </h1>
      <p className="mt-4 text-[#1C1030]/70">
        Les droits sont vérifiés côté serveur. Contactez un administrateur si vous pensez
        qu’il s’agit d’une erreur.
      </p>
    </section>
  );
}
