import Link from "next/link";
import { Megaphone, LineChart, Users, Store, CalendarClock, Target } from "lucide-react";
import Section from "@/components/Section";
import PageHero from "@/components/PageHero";
import Faq from "@/components/Faq";
import CtaBand from "@/components/CtaBand";

export const metadata = {
  title: "Digital Marketing — Social Media, Promotions & Ads | UMS",
  description:
    "Social media management for single and multi-store brands, promotions, Meta and Google ads and monthly reporting, from a team that also builds your website and runs your IT.",
  alternates: { canonical: "/marketing" },
  openGraph: {
    images: ["/og?title=Digital%20Marketing&subtitle=Social%20media%2C%20promotions%20%26%20ads"],
  },
};

const SERVICES = [
  { Icon: Users, t: "Social media management", d: "Content, scheduling and community management across Facebook and Instagram." },
  { Icon: Store, t: "Multi-store promotions", d: "Regional, national and store promotions rolled out on time across every branch page." },
  { Icon: Megaphone, t: "Meta & Google ads", d: "Paid campaigns that drive reach, foot traffic, leads and online sales." },
  { Icon: CalendarClock, t: "Planned and scheduled", d: "Posts planned ahead and scheduled on time, so nothing is missed." },
  { Icon: LineChart, t: "Monthly reporting", d: "Clear reports on reach, engagement and results, in plain language." },
  { Icon: Target, t: "Strategy", d: "A content plan, tone and posting rhythm that fits your brand and your goals." },
];

const STEPS = [
  { t: "Audit & quick wins", d: "We review your pages, ads and website, then fix the quick things first." },
  { t: "Plan & roll out", d: "We agree a content system, posting rhythm and paid plan, then run it every month." },
  { t: "Report & improve", d: "Monthly reports and regular reviews, always tied to real goals like sales, leads or foot traffic." },
];

const FAQ = [
  { q: "Can you manage pages for several stores?", a: "Yes. We run pages for multi-store groups, keeping every branch on brand and on time with promotions." },
  { q: "Do you design the posts?", a: "Yes. We create the graphics and captions for your posts and promotions." },
  { q: "What does it cost?", a: "There is no public price list. Plans are scoped per page, per channel and per goal." },
];

export default function MarketingPage() {
  return (
    <>
      <PageHero
        eyebrow="Digital marketing"
        title="Digital marketing for businesses that want results"
        intro="From single shops to multi-store retail groups, we manage your social media, run your promotions and ads, and report back in plain language."
      >
        <Link href="/contact" className="ums-btn plausible-event-name=Start+Project">Start a project</Link>
        <Link href="/work/supatrade" className="ums-btn-outline">See the SupaTrade case study</Link>
      </PageHero>

      <Section tone="tint">
        <h2 className="text-3xl font-extrabold tracking-tight md:text-[2.75rem]">What we help you do</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map(({ Icon, t, d }) => (
            <div key={t} className="flex flex-col gap-3 rounded-3xl bg-white p-8">
              <Icon className="h-8 w-8 text-[var(--primary)]" aria-hidden="true" />
              <h3 className="text-xl font-extrabold">{t}</h3>
              <p className="text-[15px] leading-relaxed text-black/70">{d}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">How we work</h2>
        <ol className="mt-9 grid gap-10 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.t} className="flex flex-col gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[rgba(150,200,205,0.35)] font-extrabold text-[#035A73]">{i + 1}</span>
              <h3 className="text-xl font-extrabold">{s.t}</h3>
              <p className="text-base leading-relaxed text-black/70">{s.d}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="tint">
        <div className="max-w-3xl">
          <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">Questions</h2>
          <div className="mt-2">
            <Faq items={FAQ} />
          </div>
        </div>
      </Section>

      <CtaBand title="Need help with your monthly content?" text="Send us links to your pages and we'll tell you what we would change, improve or scale next." />
    </>
  );
}
