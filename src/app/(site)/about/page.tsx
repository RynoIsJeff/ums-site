import Link from "next/link";
import Section from "@/components/Section";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";
import { CONTACT } from "@/lib/site";

export const metadata = {
  title: "About — Ultimate Marketing Smash",
  description:
    "Ultimate Marketing Smash (UMS) is a founder-led South African company for digital marketing, secure software, AI development and IT support, working locally and internationally.",
  alternates: { canonical: "/about" },
  openGraph: {
    images: ["/og?title=About%20UMS&subtitle=Your%20success%20is%20our%20priority"],
  },
};

const ENTRY = [
  { n: "01", t: "Market & grow", d: "Social media, promotions and ads. If your website is good enough, we start here straight away." },
  { n: "02", t: "Build & upgrade", d: "Websites, apps and business software, built securely with a developer reviewing every line." },
  { n: "03", t: "Support your IT", d: "On-site and remote IT support, audits and monthly plans that keep your business running." },
  { n: "04", t: "Maintain", d: "Hosting, updates, content and monthly reporting. This is where most of our long client relationships sit." },
];

const TIMELINE = [
  { y: "2021", t: "Ultimate Marketing Smash founded in Pongola by Ryno van der Walt." },
  { y: "2022", t: "Started with one Build It store; the partnership grew into the wider SupaTrade Group." },
  { y: "Today", t: "Digital marketing, software, AI development and IT support for clients in South Africa and internationally." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About"
        title={<>Ultimate Marketing <span className="text-[var(--primary)]">Smash</span></>}
        intro={
          <>
            UMS is a founder-led South African company. We run digital marketing, build secure websites, apps and
            software, develop with AI responsibly, and support our clients&apos; IT, on site and remotely.{" "}
            <strong className="text-black">We start where you are and move you forward.</strong>
          </>
        }
      />

      <Section className="!pt-4">
        <div className="grid items-start gap-12 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-4 text-lg leading-relaxed text-black/75">
            <h2 className="text-3xl font-extrabold tracking-tight text-black md:text-4xl">Who we are</h2>
            <p>
              UMS was started by <strong className="text-black">Ryno van der Walt</strong> in 2021. Ryno brings a software
              engineering and IT background together with hands-on marketing, so the same person who plans your
              campaigns understands your systems.
            </p>
            <p>
              We&apos;re comfortable inside a store that needs fresh content every week, and just as comfortable
              building business software, setting up a network or securing an AI feature. We are Claude certified for
              AI development, and we never leave security to AI alone.
            </p>
            <p>
              If your current website or systems are good enough, we won&apos;t force a rebuild. We improve what you have
              and plan upgrades when they make sense.
            </p>
          </div>
          <div className="ums-card bg-[var(--tint)]">
            <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-black/65">Quick profile</h3>
            <dl className="mt-4 grid gap-3 text-[15px]">
              <div><dt className="font-bold">Founded</dt><dd className="text-black/70">2021</dd></div>
              <div><dt className="font-bold">Base</dt><dd className="text-black/70">Pongola, South Africa, working locally and internationally</dd></div>
              <div><dt className="font-bold">Founder &amp; CEO</dt><dd className="text-black/70">Ryno van der Walt</dd></div>
              <div><dt className="font-bold">What we do</dt><dd className="text-black/70">Digital marketing, web, app &amp; software, AI development, IT services</dd></div>
              <div><dt className="font-bold">Contact</dt><dd className="text-black/70"><a className="ums-link" href={CONTACT.phoneHref}>{CONTACT.phoneDisplay}</a></dd></div>
            </dl>
          </div>
        </div>
      </Section>

      <Section tone="tint">
        <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">How we work with you</h2>
        <div className="mt-9 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {ENTRY.map((e) => (
            <div key={e.n} className="flex flex-col gap-2 rounded-3xl bg-white p-7">
              <span className="text-xs font-bold tracking-wide text-black/50">{e.n}</span>
              <h3 className="text-xl font-extrabold">{e.t}</h3>
              <p className="text-[15px] leading-relaxed text-black/70">{e.d}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">Our story so far</h2>
        <ol className="mt-8 grid gap-6 border-l-2 border-[var(--accent)] pl-6">
          {TIMELINE.map((t) => (
            <li key={t.y}>
              <p className="text-xl font-extrabold text-[var(--primary-text)]">{t.y}</p>
              <p className="mt-1 text-base leading-relaxed text-black/70">{t.t}</p>
            </li>
          ))}
        </ol>
        <p className="mt-10 text-base text-black/70">
          See the work in our <Link className="ums-link" href="/work">case studies</Link>.
        </p>
      </Section>

      <Section tone="tint">
        <div className="max-w-3xl">
          <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">No public pricing, on purpose</h2>
          <p className="mt-4 text-lg leading-relaxed text-black/70">
            A hardware group with many branches isn&apos;t the same as a one-location café, and a monthly IT plan for a
            store isn&apos;t the same as a custom app. We scope each client separately and break bigger work into
            milestones, so you only pay for what you need.
          </p>
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
