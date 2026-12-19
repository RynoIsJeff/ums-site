import Image from "next/image";
import Link from "next/link";
import { Megaphone, Code2, Sparkles, Server, ShieldCheck, ArrowRight } from "lucide-react";
import Section from "@/components/Section";
import CtaBand from "@/components/CtaBand";

export const metadata = {
  title: "Ultimate Marketing Smash — Digital Marketing, Software & IT",
  description:
    "Digital marketing, secure web, app and software development, Claude certified AI development and on-site and remote IT support. Based in Pongola, South Africa, working locally and internationally.",
  alternates: { canonical: "/" },
};

const LOGOS = [
  { src: "/client-logo/buildit.png", alt: "Build It", w: 800, h: 207 },
  { src: "/client-logo/supatrade.png", alt: "SupaTrade", w: 493, h: 104 },
  { src: "/client-logo/engen.jpg", alt: "Engen", w: 600, h: 408 },
  { src: "/client-logo/steers.jpg", alt: "Steers", w: 316, h: 316 },
  { src: "/client-logo/debonairs.png", alt: "Debonairs Pizza", w: 225, h: 225 },
  { src: "/client-logo/caplant.png", alt: "Civils Agri Plant", w: 500, h: 310 },
  { src: "/client-logo/tugam.png", alt: "Tugam Cattle & Game Farm", w: 492, h: 318 },
];

const PANEL = [
  { Icon: Megaphone, title: "Digital marketing", text: "Social media, promotions and ads" },
  { Icon: Code2, title: "Web, app & software", text: "Websites, portals and business systems" },
  { Icon: Sparkles, title: "AI development", text: "Claude certified, human reviewed" },
  { Icon: Server, title: "IT support", text: "On-site in northern KZN, remote further away", isNew: true },
];

const SERVICES = [
  {
    Icon: Megaphone,
    title: "Digital marketing",
    text: "Social media for single and multi-store brands, promotions, Meta and Google ads, and monthly reporting.",
    href: "/marketing",
    cta: "Marketing",
  },
  {
    Icon: Code2,
    title: "Web, app & software",
    text: "Secure websites, apps, portals and business software, built, hosted and looked after.",
    href: "/development",
    cta: "Development",
  },
  {
    Icon: Sparkles,
    title: "AI development",
    text: "Claude certified development: AI assistants, automation and smart features built into your systems, with every line reviewed by a person.",
    href: "/ai-development",
    cta: "AI development",
  },
];

const WHY = [
  { title: "Since 2021", text: "Helping businesses in South Africa and abroad grow" },
  { title: "One team", text: "Marketing, software, AI and IT, with one point of contact" },
  { title: "On-site + remote", text: "IT support that comes to you, or connects to you" },
  { title: "Human reviewed", text: "Every line of code checked by a developer, never left to AI alone" },
];

const SECURE = [
  { title: "Every line reviewed by a developer", text: "AI-written code is read, tested and fixed before it goes anywhere near your business." },
  { title: "Security checks before launch", text: "Logins, access rules and customer data are checked before anything goes live." },
  { title: "Built to keep your data yours", text: "Sensible access controls, backups and hosting you can trust." },
];

const CASES = [
  {
    slug: "supatrade",
    logo: "/client-logo/supatrade.png",
    w: 493,
    h: 104,
    tags: "Social media · IT support · 12 stores",
    title: "SupaTrade Group",
    text: "From a one-store trial in 2022 to 12 stores across Build It, Engen, Steers and Debonairs, from Pongola to Ulundi.",
  },
  {
    slug: "caplant",
    logo: "/client-logo/caplant.png",
    w: 500,
    h: 310,
    tags: "Website · Hosting",
    title: "Civils Agri Plant",
    text: "A service-first website for plant hire, sand, stone and bricks, built and hosted by UMS.",
  },
  {
    slug: "tugam",
    logo: "/client-logo/tugam.png",
    w: 492,
    h: 318,
    tags: "Website · Domain & email",
    title: "Tugam Cattle & Game Farm",
    text: "Launched fast, then rebuilt as a full custom site for accommodation, hunting and venue hire.",
  },
];

const STEPS = [
  { title: "Talk", text: "Tell us what you need, on a call, on WhatsApp or in person. We start where you are." },
  { title: "Plan", text: "You get a clear plan and quote for your business. No public price list, no surprises." },
  { title: "Deliver and support", text: "We build, run and look after it, and report back every month." },
];

export default function Home() {
  return (
    <>
      {/* HERO */}
      <section className="bg-white pb-16 pt-14 md:pt-20">
        <div className="ums-wrap ums-fade grid items-center gap-12 lg:grid-cols-2">
          <div>
            <span className="ums-pill">New: on-site and remote IT support</span>
            <h1 className="mt-5 text-[2.6rem] font-extrabold leading-[1.04] tracking-tight md:text-6xl">
              Marketing, software and IT. <span className="text-[var(--primary)]">One team.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-black/70 md:text-xl">
              We run your digital marketing, build secure websites, apps and software with Claude certified AI
              development, and now keep your computers and network running. Based in Pongola, South Africa, working
              with clients locally and internationally.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/contact" className="ums-btn plausible-event-name=Start+Project">Start a project</Link>
              <Link href="/work" className="ums-btn-outline">See our work</Link>
            </div>
          </div>

          <div className="ums-dark rounded-[1.75rem] p-6 md:p-7">
            <p className="ums-eyebrow px-1 pb-3">One partner for</p>
            <ul className="grid gap-3">
              {PANEL.map(({ Icon, title, text, isNew }) => (
                <li key={title} className="flex items-center gap-4 rounded-2xl bg-white/[0.06] px-4 py-4">
                  <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-[rgba(2,214,228,0.14)]">
                    <Icon className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-[17px] font-extrabold">{title}</span>
                    <span className="block text-sm text-white/75">{text}</span>
                  </span>
                  {isNew ? (
                    <span className="rounded-full bg-[var(--accent)] px-2.5 py-1 text-[11px] font-extrabold text-[var(--ink)]">NEW</span>
                  ) : null}
                </li>
              ))}
            </ul>
            <p className="flex items-center gap-2 px-1 pt-4 text-sm text-white/80">
              <ShieldCheck className="h-5 w-5 flex-none text-[var(--accent)]" aria-hidden="true" />
              Secure by design: every line of code reviewed by a developer
            </p>
          </div>
        </div>
      </section>

      {/* LOGOS */}
      <section className="bg-white pb-16">
        <div className="ums-wrap">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.14em] text-black/60">Trusted by businesses like these</p>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {LOGOS.map((l) => (
              <li key={l.alt} className="flex h-24 items-center justify-center rounded-2xl border border-black/8 bg-white p-4">
                <Image src={l.src} alt={l.alt} width={l.w} height={l.h} className="max-h-full w-auto object-contain" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* SERVICES */}
      <Section tone="tint">
        <h2 className="max-w-3xl text-3xl font-extrabold tracking-tight md:text-[2.75rem] md:leading-tight">
          Everything your business needs to be seen and stay running
        </h2>
        <p className="mt-3 max-w-2xl text-lg text-black/70">Use one service or all four. Same team, one point of contact.</p>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map(({ Icon, title, text, href, cta }) => (
            <div key={title} className="flex flex-col gap-3 rounded-3xl bg-white p-8">
              <Icon className="h-9 w-9 text-[var(--primary)]" aria-hidden="true" />
              <h3 className="text-xl font-extrabold">{title}</h3>
              <p className="text-[15px] leading-relaxed text-black/70">{text}</p>
              <Link href={href} className="ums-link mt-auto inline-flex items-center gap-1">
                {cta} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ))}
          <div className="ums-dark flex flex-col gap-3 rounded-3xl p-8">
            <div className="flex items-center justify-between">
              <Server className="h-9 w-9 text-[var(--accent)]" aria-hidden="true" />
              <span className="rounded-full bg-[var(--accent)] px-2.5 py-1 text-xs font-extrabold text-[var(--ink)]">NEW</span>
            </div>
            <h3 className="text-xl font-extrabold">IT services</h3>
            <p className="text-[15px] leading-relaxed text-white/80">On-site and remote IT support, audits, networks and monthly support plans.</p>
            <Link href="/it-services" className="mt-auto inline-flex items-center gap-1 font-bold text-[var(--accent)] hover:text-white">
              IT services <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Section>

      {/* WHY */}
      <Section>
        <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">Why businesses choose UMS</h2>
        <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map((w) => (
            <div key={w.title} className="border-t-[3px] border-[var(--accent)] pt-5">
              <p className="text-3xl font-extrabold tracking-tight text-[var(--primary-text)]">{w.title}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-black/70">{w.text}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* SECURE BY DESIGN */}
      <Section tone="tint">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <span className="ums-eyebrow">Secure by design</span>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight md:text-[2.75rem]">
              AI helps us build faster. People keep it secure.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-black/70">
              We use AI, including Claude, as a tool, not a shortcut. We don&apos;t leave it to AI to do everything: a
              developer designs, reviews and tests every feature, so your software doesn&apos;t carry hidden security
              risks.
            </p>
          </div>
          <ul className="grid gap-6">
            {SECURE.map((s) => (
              <li key={s.title} className="flex items-start gap-4">
                <ShieldCheck className="mt-0.5 h-6 w-6 flex-none text-[var(--primary)]" aria-hidden="true" />
                <span>
                  <strong className="block text-lg">{s.title}</strong>
                  <span className="text-[15px] leading-relaxed text-black/70">{s.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* RECENT WORK */}
      <Section>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-3xl font-extrabold tracking-tight md:text-[2.75rem]">Recent work</h2>
          <Link href="/work" className="ums-link">All case studies →</Link>
        </div>
        <div className="grid gap-8 md:grid-cols-3">
          {CASES.map((c) => (
            <Link key={c.slug} href={`/work/${c.slug}`} className="group flex flex-col gap-3">
              <div className="flex aspect-[4/3] items-center justify-center rounded-3xl bg-[#E6F1F3] p-12 transition-colors group-hover:bg-[#D6EAEE]">
                <Image src={c.logo} alt="" width={c.w} height={c.h} className="max-h-full w-auto object-contain" />
              </div>
              <span className="text-sm font-bold text-[var(--primary-text)]">{c.tags}</span>
              <span className="text-xl font-extrabold group-hover:text-[var(--primary-text)]">{c.title}</span>
              <span className="text-[15px] leading-relaxed text-black/70">{c.text}</span>
            </Link>
          ))}
        </div>
      </Section>

      {/* IT BAND */}
      <section className="bg-white pb-20">
        <div className="ums-wrap">
          <div className="ums-dark grid items-center gap-10 rounded-[2rem] p-8 md:p-16 lg:grid-cols-2">
            <div>
              <span className="ums-eyebrow">New service</span>
              <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight md:text-[2.75rem]">IT support that comes to you</h2>
              <p className="mt-4 text-lg leading-relaxed text-white/80">
                Monthly support plans, remote support, on-site call-outs and IT audits for stores and offices: on site
                across northern KZN, remotely further away.
              </p>
              <Link href="/it-services" className="ums-btn-light mt-7">Book an IT audit</Link>
            </div>
            <ul className="grid gap-3 text-[17px]">
              {[
                "Computers, printers and till support",
                "Networks and Wi-Fi that stay up",
                "Business email, domains and backups",
                "Remote support for quick fixes, no waiting for a visit",
                "A clear report after every visit",
              ].map((t) => (
                <li key={t} className="rounded-2xl bg-white/[0.07] px-5 py-4">{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* HOW WE WORK */}
      <Section>
        <h2 className="text-3xl font-extrabold tracking-tight md:text-[2.75rem]">How we work</h2>
        <ol className="mt-9 grid gap-10 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex flex-col gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[rgba(150,200,205,0.3)] font-extrabold text-[#035A73]">{i + 1}</span>
              <h3 className="text-xl font-extrabold">{s.title}</h3>
              <p className="text-base leading-relaxed text-black/70">{s.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <CtaBand />
    </>
  );
}
