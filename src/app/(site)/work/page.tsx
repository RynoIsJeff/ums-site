import Image from "next/image";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import Section from "@/components/Section";
import CtaBand from "@/components/CtaBand";

export const metadata = {
  title: "Work & Case Studies — UMS",
  description:
    "Case studies from Ultimate Marketing Smash: social media and IT support across the SupaTrade Group's 12 stores, and websites built and hosted for Civils Agri Plant and Tugam Cattle & Game Farm.",
  alternates: { canonical: "/work" },
  openGraph: {
    images: ["/og?title=Selected%20Work&subtitle=Case%20studies%20%26%20outcomes"],
  },
};

const CASES = [
  {
    slug: "supatrade",
    title: "SupaTrade Group",
    summary:
      "From a one-store social media trial in 2022 to social media and IT support across 12 stores: Build It, Engen, Steers and Debonairs, from Pongola to Ulundi.",
    tags: ["Social media", "IT support", "Multi-store", "Monthly reporting"],
    logo: "/client-logo/supatrade.png",
    w: 493,
    h: 104,
  },
  {
    slug: "caplant",
    title: "Civils Agri Plant",
    summary:
      "A service-first website for plant hire, sand & stone and bricks, with a clear contact and quote flow. Designed, built and hosted by UMS.",
    tags: ["Website", "Hosting", "Contact & quote"],
    logo: "/client-logo/caplant.png",
    w: 500,
    h: 310,
  },
  {
    slug: "tugam",
    title: "Tugam Cattle & Game Farm",
    summary:
      "Launched fast on a site builder, then rebuilt as a full custom site for accommodation, cattle, hunting and venue hire, with domain and email managed by UMS.",
    tags: ["Website", "Domain & email", "Hosting"],
    logo: "/client-logo/tugam.png",
    w: 492,
    h: 318,
  },
];

export default function WorkPage() {
  return (
    <>
      <PageHero
        eyebrow="Work"
        title="Case studies & outcomes"
        intro="A few of the businesses we market, build for and support, from multi-store retail groups to construction and tourism."
      />
      <Section className="!pt-4">
        <div className="grid gap-10 md:grid-cols-3">
          {CASES.map((c) => (
            <Link key={c.slug} href={`/work/${c.slug}`} className="group flex flex-col gap-3">
              <div className="flex aspect-[4/3] items-center justify-center rounded-3xl bg-[#E6F1F3] p-12 transition-colors group-hover:bg-[#D6EAEE]">
                <Image src={c.logo} alt="" width={c.w} height={c.h} className="max-h-full w-auto object-contain" />
              </div>
              <h2 className="text-2xl font-extrabold group-hover:text-[var(--primary-text)]">{c.title}</h2>
              <p className="text-[15px] leading-relaxed text-black/70">{c.summary}</p>
              <ul className="flex flex-wrap gap-2">
                {c.tags.map((t) => (
                  <li key={t} className="rounded-full bg-[var(--tint)] px-3 py-1 text-xs font-semibold text-black/70">{t}</li>
                ))}
              </ul>
              <span className="ums-link mt-1">Read the case study →</span>
            </Link>
          ))}
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
