export function HeroDecor() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_78%)]" />
      <div className="blob animate-float -left-24 top-8 h-72 w-72 bg-[#B0125B]/20" />
      <div className="blob animate-float-late -right-20 top-40 h-80 w-80 bg-[#FFD23F]/30" />
    </div>
  );
}
