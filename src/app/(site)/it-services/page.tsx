import Link from "next/link";
import { Check } from "lucide-react";
import Section from "@/components/Section";
import PageHero from "@/components/PageHero";
import Faq from "@/components/Faq";
import CtaBand from "@/components/CtaBand";
import { CONTACT } from "@/lib/site";

export const metadata = {
  title: "IT Support & Services — On-site and Remote | UMS",
  description:
    "On-site and remote IT support for stores, offices and growing businesses: monthly support plans, IT audits, networks, computers, tills, email, backups and security. Based in Pongola, northern KwaZulu-Natal.",
  alternates: { canonical: "/it-services" },
  openGraph: {
    images: ["/og?title=IT%20Support%20%26%20Services&subtitle=On-site%20and%20remote"],
  },
};

const AUDIT = [
  { t: "Computers, printers & tills", d: "Health, updates and what needs replacing" },
  { t: "Network & Wi-Fi", d: "Speed, coverage and weak spots" },
  { t: "Backups", d: "Are they running, and can we restore them?" },
  { t: "Security", d: "Antivirus, passwords and who has access" },
  { t: "Email & domains", d: "Accounts, renewals and spam protection" },
];

const SERVICES = [
  { t: "Monthly IT support plans", d: "Regular check-ins, priority call-outs and one person who knows your setup." },
  { t: "Remote support", d: "We connect securely to your computer and fix most problems on the spot, without waiting for a site visit." },
  { t: "On-site call-outs & IT audits", d: "We visit, check your computers, network, backups and security, and give you a clear report of what to fix first." },
  { t: "Networks & Wi-Fi", d: "Setup and troubleshooting for reliable connections across your shop floor and office." },
  { t: "Computers, printers & tills", d: "Setup, upgrades and fixes so tills and back-office machines keep working." },
  { t: "Email, domains & hosting", d: "Business email, domain renewals, Microsoft 365 or Google Workspace setup and moves." },
  { t: "Backups & security basics", d: "Updates, antivirus, backup checks and sensible password practice." },
];

const STEPS = [
  { t: "Audit", d: "We visit and check your computers, network, backups and security." },
  { t: "Plan", d: "You get a short, plain report and a monthly plan that fits your business." },
  { t: "Support", d: "We keep everything running, remotely and on site, and report back every month." },
];

const WHY = [
  "A software engineering background and Claude certified development, not just a repair shop",
  "One partner for marketing, website and IT",
  "Remote help straight away, and we come to you when it needs hands on",
  "Clear, plain-language reports after every visit",
];

const FAQ = [
  { q: "Do you come on site?", a: "Yes. We visit your store or office for setups, audits and hardware, and handle most day-to-day problems remotely." },
  { q: "Which areas do you cover?", a: "On-site support across northern KwaZulu-Natal from our base in Pongola. Remote support is available for clients further away." },
  { q: "Do you offer remote support?", a: "Yes. We connect securely to your computer to fix problems, change settings and help your staff." },
  { q: "How is IT support priced?", a: "There is no public price list. Monthly plans are scoped to your business, and site visits include travel billed per kilometre." },
  {
    q: "How do I get help quickly?",
    a: (
      <>
        Call <a className="ums-link" href={CONTACT.phoneHref}>{CONTACT.phoneDisplay}</a> or{" "}
        <a className="ums-link" href={CONTACT.whatsappHref} target="_blank" rel="noreferrer">WhatsApp us</a>.
      </>
    ),
  },
];

export default function ItServicesPage() {
  return (
    <>
      <PageHero
        dark
        eyebrow="IT services"
        title="IT that keeps your business running"
        intro="On-site and remote IT support for stores, offices and growing businesses, from the same team that runs your marketing and website. On site across northern KwaZulu-Natal, and remote support for clients further away."
        aside={
          <div className="rounded-[1.75rem] border border-white/12 bg-white/[0.05] p-6 md:p-7">
            <p className="ums-eyebrow px-1 pb-3">What an IT audit covers</p>
            <ul className="grid gap-2.5">
              {AUDIT.map((a) => (
                <li key={a.t} className="flex items-center gap-4 rounded-2xl bg-white/[0.06] px-4 py-3.5">
                  <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-[var(--accent)] text-[var(--ink)]">
                    <Check className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-bold">{a.t}</span>
                    <span className="block text-sm text-white/70">{a.d}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="px-1 pt-4 text-sm text-white/80">You get a plain-language report with what to fix first.</p>
          </div>
        }
      >
        <Link href="/contact?service=it" className="ums-btn-light plausible-event-name=Book+IT+Audit">Book an IT audit</Link>
        <a href={CONTACT.phoneHref} className="ums-btn-ghost-dark plausible-event-name=Call">Call {CONTACT.phoneDisplay}</a>
        <a href={CONTACT.whatsappHref} target="_blank" rel="noreferrer" className="ums-btn-ghost-dark plausible-event-name=WhatsApp">WhatsApp us</a>
      </PageHero>

      <Section>
        <h2 className="text-3xl font-extrabold tracking-tight md:text-[2.75rem]">What we look after</h2>
        <p className="mt-3 max-w-2xl text-lg text-black/70">Pick a monthly plan or call us when you need us.</p>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s) => (
            <div key={s.t} className="ums-card flex flex-col gap-2.5">
              <h3 className="text-xl font-extrabold">{s.t}</h3>
              <p className="text-[15px] leading-relaxed text-black/70">{s.d}</p>
            </div>
          ))}
        </div>
      </Section>

      <section className="bg-white pb-20">
        <div className="ums-wrap">
          <div className="ums-dark rounded-[2rem] p-8 md:p-16">
            <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">How it works</h2>
            <ol className="mt-10 grid gap-10 md:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.t} className="flex flex-col gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent)] font-extrabold text-[var(--ink)]">{i + 1}</span>
                  <h3 className="text-xl font-extrabold">{s.t}</h3>
                  <p className="text-base leading-relaxed text-white/80">{s.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <Section className="!pt-0">
        <div className="grid gap-14 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">Why UMS for IT</h2>
            <ul className="mt-6 grid gap-4 text-[17px] leading-relaxed">
              {WHY.map((w) => (
                <li key={w} className="flex gap-3">
                  <Check className="mt-1 h-5 w-5 flex-none text-[var(--primary)]" aria-hidden="true" />
                  {w}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">Questions</h2>
            <div className="mt-2">
              <Faq items={FAQ} />
            </div>
          </div>
        </div>
      </Section>

      <CtaBand
        title="Start with an IT audit"
        text="We check everything and tell you what to fix first. No public pricing: plans are scoped to your business."
      />
    </>
  );
}
