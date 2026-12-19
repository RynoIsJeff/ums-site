import Link from "next/link";
import { Code2, Wrench, ShieldCheck, Workflow, Server, LineChart } from "lucide-react";
import Section from "@/components/Section";
import PageHero from "@/components/PageHero";
import Faq from "@/components/Faq";
import CtaBand from "@/components/CtaBand";

export const metadata = {
  title: "Web, App & Software Development — Secure by Design | UMS",
  description:
    "Secure websites, web apps, portals and business software, built, hosted and looked after. AI helps us build faster; a developer reviews and tests every feature.",
  alternates: { canonical: "/development" },
  openGraph: {
    images: ["/og?title=Web%2C%20App%20%26%20Software%20Development&subtitle=Secure%20by%20design"],
  },
};

const OFFERINGS = [
  { Icon: Code2, t: "Websites & platforms", d: "Fast, modern marketing sites, portals and web apps that are easy to update." },
  { Icon: Workflow, t: "Business software & internal tools", d: "Job portals, dashboards and store-level tools that replace spreadsheets and WhatsApp threads." },
  { Icon: Wrench, t: "Upgrades & rescues", d: "If your current site is slow, dated or hard to manage, we rebuild it on a stack that is easier to grow." },
  { Icon: ShieldCheck, t: "Secure by design", d: "Access rules, safe handling of customer data and security checks before anything goes live." },
  { Icon: Server, t: "Hosting & maintenance", d: "We host, update and look after what we build, so you are never left with an orphaned site." },
  { Icon: LineChart, t: "Built to be measured", d: "Analytics and goals wired in, so your marketing has real numbers to work with." },
];

const SECURE = [
  { t: "Designed by a developer", d: "We plan the structure, data and access rules before any code is written." },
  { t: "AI as a tool, not a shortcut", d: "AI, including Claude, speeds up the work. Every line it writes is read, tested and fixed by a developer." },
  { t: "Checked before launch", d: "Logins, permissions and customer data are tested before your site or app goes live." },
];

const STEPS = [
  { t: "Discovery & audit", d: "We look at what you have today, what works, what doesn't and where you want to go." },
  { t: "Scope & plan", d: "We agree a practical first version, what ships first and what can wait, scoped to your budget." },
  { t: "Build, launch & support", d: "We design, build and launch in short feedback loops, then host and maintain it." },
];

const FAQ = [
  { q: "Can you work with my existing website?", a: "Yes. If it is good enough we improve it; if it is holding you back we rebuild it. We tell you honestly which makes sense." },
  { q: "Do you use AI to build software?", a: "Yes, as a tool. A developer designs, reviews and tests every feature, so nothing goes live that hasn't been checked." },
  { q: "Who hosts the site?", a: "We can host and maintain it for you, or hand it over to your own hosting if you prefer." },
  { q: "How much does a website cost?", a: "There is no public price list. Every project is scoped to what you need, and we break bigger builds into milestones." },
];

export default function DevelopmentPage() {
  return (
    <>
      <PageHero
        eyebrow="Web, app & software development"
        title="Secure websites, apps and software built to grow with you"
        intro="Some clients come to us with an idea. Others have a website or system that is holding them back. We build and modernise websites, apps and business software, and we build them securely."
      >
        <Link href="/contact" className="ums-btn plausible-event-name=Start+Project">Start a project</Link>
        <Link href="/ai-development" className="ums-btn-outline">AI development</Link>
      </PageHero>

      <Section tone="tint">
        <h2 className="text-3xl font-extrabold tracking-tight md:text-[2.75rem]">What we build</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {OFFERINGS.map(({ Icon, t, d }) => (
            <div key={t} className="flex flex-col gap-3 rounded-3xl bg-white p-8">
              <Icon className="h-8 w-8 text-[var(--primary)]" aria-hidden="true" />
              <h3 className="text-xl font-extrabold">{t}</h3>
              <p className="text-[15px] leading-relaxed text-black/70">{d}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid items-start gap-12 lg:grid-cols-2">
          <div>
            <span className="ums-eyebrow">Secure by design</span>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight md:text-[2.75rem]">
              We don&apos;t leave your security to AI
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-black/70">
              AI helps us build faster, but software written by AI alone can hide security risks. That&apos;s why a
              developer stays in charge of every project.
            </p>
          </div>
          <ul className="grid gap-5">
            {SECURE.map((s) => (
              <li key={s.t} className="ums-card">
                <strong className="block text-lg">{s.t}</strong>
                <span className="mt-1 block text-[15px] leading-relaxed text-black/70">{s.d}</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section tone="tint">
        <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">How a project runs</h2>
        <ol className="mt-9 grid gap-10 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.t} className="flex flex-col gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[rgba(150,200,205,0.35)] font-extrabold text-[#035A73]">{i + 1}</span>
              <h3 className="text-xl font-extrabold">{s.t}</h3>
              <p className="text-base leading-relaxed text-black/70">{s.d}</p>
            </li>
          ))}
        </ol>
        <p className="mt-10 text-base text-black/70">
          Recent builds include <Link className="ums-link" href="/work/caplant">Civils Agri Plant</Link> and{" "}
          <Link className="ums-link" href="/work/tugam">Tugam Cattle &amp; Game Farm</Link>.
        </p>
      </Section>

      <Section>
        <div className="max-w-3xl">
          <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">Questions</h2>
          <div className="mt-2">
            <Faq items={FAQ} />
          </div>
        </div>
      </Section>

      <CtaBand title="Not sure if you need a rebuild or a fresh start?" text="Send us your current website link and we'll tell you honestly whether to upgrade, rebuild or leave it as it is." />
    </>
  );
}
