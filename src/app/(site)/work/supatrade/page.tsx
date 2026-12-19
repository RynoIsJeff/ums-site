import Link from "next/link";
import Section from "@/components/Section";
import CtaBand from "@/components/CtaBand";
import Card from "@/components/ui/Card";
import CaseCover from "@/components/CaseCover";

export const metadata = {
  title: "Case Study — SupaTrade Group | UMS",
  description:
    "How Ultimate Marketing Smash grew from a one-store social media trial to social media and IT support across the SupaTrade Group's 12 Build It, Engen, Steers and Debonairs stores.",
  alternates: { canonical: "/work/supatrade" },
  openGraph: {
    images: ["/og?title=SupaTrade%20Group&subtitle=Social%20media%20%26%20IT%20across%2012%20stores"],
  },
};

const STORES = [
  { brand: "Build It", towns: "Pongola, Mkuze, Manguzi, Mbazwana and Ulundi" },
  { brand: "Engen", towns: "Mbazwana, Ingwavuma and Ndumu" },
  { brand: "Steers", towns: "Mbazwana and Ulundi" },
  { brand: "Debonairs", towns: "Mbazwana and Ulundi" },
];

export default function SupaTradeCase() {
  return (
    <>
      <section className="bg-white pb-6 pt-16 md:pt-20">
        <div className="ums-wrap ums-fade">
          <span className="ums-eyebrow">Case study</span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight md:text-6xl">SupaTrade Group</h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-black/70 md:text-xl">
            What started as a one-store social media trial in 2022 is now social media and IT support across 12 stores
            in the SupaTrade Group: Build It, Engen, Steers and Debonairs, from Pongola to Ulundi. Engagement has grown
            by more than <strong className="text-black">2500%</strong> since we took over.
          </p>
          <div className="mt-10">
            <CaseCover logo="/client-logo/supatrade.png" alt="SupaTrade Group logo" width={493} height={104} />
          </div>
        </div>
      </section>

      <Section>
        <h2 className="text-3xl font-extrabold tracking-tight">Background</h2>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-black/70">
          In August 2022, UMS approached Build It Pongola with a proposal to refresh their social media. The work began
          as a one-store trial in September 2022. Consistent results led SupaTrade to extend the partnership to their
          other Build It stores and their Engen, Steers and Debonairs outlets, and later to add IT support.
        </p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <Card>
            <h3 className="text-lg font-extrabold">Client</h3>
            <p className="mt-2 text-[15px] text-black/70">SupaTrade Group: 12 stores across northern KwaZulu-Natal</p>
          </Card>
          <Card>
            <h3 className="text-lg font-extrabold">Services</h3>
            <p className="mt-2 text-[15px] text-black/70">Social media, creative, monthly reporting and IT support</p>
          </Card>
          <Card>
            <h3 className="text-lg font-extrabold">Duration</h3>
            <p className="mt-2 text-[15px] text-black/70">September 2022 to today (ongoing)</p>
          </Card>
        </div>
      </Section>

      <Section tone="tint">
        <h2 className="text-3xl font-extrabold tracking-tight">The stores</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STORES.map((s) => (
            <div key={s.brand} className="rounded-3xl bg-white p-7">
              <h3 className="text-xl font-extrabold">{s.brand}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-black/70">{s.towns}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight">Social media results</h2>
            <p className="mt-4 text-lg leading-relaxed text-black/70">
              Compared with the previous social media manager, engagement has grown by more than 2500%, with steady
              month-on-month growth in reach and in-store campaign participation.
            </p>
            <ul className="mt-5 list-disc space-y-2 pl-5 text-[15px] text-black/75">
              <li>Store pages run under one creative system</li>
              <li>Regional, national and store promotions rolled out on time</li>
              <li>Consistent brand tone across every branch</li>
              <li>Close coordination with local store teams</li>
            </ul>
          </div>
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight">IT support</h2>
            <p className="mt-4 text-lg leading-relaxed text-black/70">
              UMS also looks after IT across all 12 stores on monthly support plans, so the same team that runs the
              marketing keeps the tills, computers and networks running.
            </p>
            <ul className="mt-5 list-disc space-y-2 pl-5 text-[15px] text-black/75">
              <li>Monthly IT support for every store</li>
              <li>On-site visits and IT audits</li>
              <li>Remote support between visits for quick fixes</li>
              <li>One point of contact for marketing and IT</li>
            </ul>
            <Link href="/it-services" className="ums-link mt-6 inline-block">About our IT services →</Link>
          </div>
        </div>
      </Section>

      <Section tone="tint">
        <h2 className="text-3xl font-extrabold tracking-tight">Next: an HR and recruitment platform</h2>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-black/70">
          UMS identified a gap in SupaTrade&apos;s hiring process and proposed a dedicated HR web platform to centralise
          job listings, applications and candidate tracking across the stores. It will be designed, built and
          maintained by UMS.
        </p>
      </Section>

      <CtaBand />
    </>
  );
}
