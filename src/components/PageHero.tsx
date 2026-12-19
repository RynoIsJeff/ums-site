type PageHeroProps = {
  eyebrow: string;
  title: React.ReactNode;
  intro: React.ReactNode;
  children?: React.ReactNode;
  aside?: React.ReactNode;
  dark?: boolean;
};

export default function PageHero({ eyebrow, title, intro, children, aside, dark = false }: PageHeroProps) {
  return (
    <section className={dark ? "ums-dark py-20 md:py-24" : "bg-white pt-16 pb-12 md:pt-20"}>
      <div className={`ums-wrap ums-fade grid items-center gap-12 ${aside ? "lg:grid-cols-2" : ""}`}>
        <div className={aside ? "" : "max-w-3xl"}>
          <span className="ums-eyebrow">{eyebrow}</span>
          <h1 className="mt-4 text-4xl font-extrabold leading-[1.06] tracking-tight md:text-6xl">{title}</h1>
          <div className={`mt-5 text-lg leading-relaxed md:text-xl ${dark ? "text-white/80" : "text-black/70"}`}>{intro}</div>
          {children ? <div className="mt-8 flex flex-wrap gap-3">{children}</div> : null}
        </div>
        {aside}
      </div>
    </section>
  );
}
