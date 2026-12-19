import Link from "next/link";
import { Bot, Workflow, Sparkles, ShieldCheck } from "lucide-react";
import Section from "@/components/Section";
import PageHero from "@/components/PageHero";
import Faq from "@/components/Faq";
import CtaBand from "@/components/CtaBand";

export const metadata = {
  title: "AI Development — Claude Certified, Human Reviewed | UMS",
  description:
    "Claude certified AI development: assistants, automation and AI features built into your systems, with a developer reviewing every line so security isn't left to AI.",
  alternates: { canonical: "/ai-development" },
  openGraph: {
    images: ["/og?title=AI%20Development&subtitle=Claude%20certified%2C%20human%20reviewed"],
  },
};

const USES = [
  { Icon: Bot, t: "AI assistants", d: "Assistants that answer customer or staff questions from your own information." },
  { Icon: Workflow, t: "Automation", d: "Take repetitive admin off your team: reports, data capture, sorting and follow-ups." },
  { Icon: Sparkles, t: "AI features in your software", d: "Smart search, summaries and content tools built into the systems you already use." },
];

const FAQ = [
  { q: "What does Claude certified mean?", a: "We are certified in building with Claude, Anthropic's AI. It means we know how to use it well, and where its limits are." },
  { q: "Is my data safe?", a: "We design what data the AI can see, who can use it and how it is stored, and a developer checks it before anything goes live." },
  { q: "Will AI replace my staff?", a: "That isn't the aim. We use AI to take repetitive work off your team so they can spend time on customers." },
];

export default function AiDevelopmentPage() {
  return (
    <>
      <PageHero
        eyebrow="AI development"
        title="Claude certified AI development, reviewed by a person"
        intro="We build AI assistants, automation and smart features into your business systems. AI does the heavy lifting; a developer designs, checks and tests every part of it."
      >
        <Link href="/contact" className="ums-btn plausible-event-name=Start+Project">Talk to us about AI</Link>
        <Link href="/development" className="ums-btn-outline">Web, app &amp; software</Link>
      </PageHero>

      <Section tone="tint">
        <h2 className="text-3xl font-extrabold tracking-tight md:text-[2.75rem]">Where AI can help your business</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {USES.map(({ Icon, t, d }) => (
            <div key={t} className="flex flex-col gap-3 rounded-3xl bg-white p-8">
              <Icon className="h-8 w-8 text-[var(--primary)]" aria-hidden="true" />
              <h3 className="text-xl font-extrabold">{t}</h3>
              <p className="text-[15px] leading-relaxed text-black/70">{d}</p>
            </div>
          ))}
        </div>
      </Section>

      <section className="bg-white py-20">
        <div className="ums-wrap">
          <div className="ums-dark grid items-center gap-10 rounded-[2rem] p-8 md:p-16 lg:grid-cols-2">
            <div>
              <span className="ums-eyebrow">Secure by design</span>
              <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight md:text-[2.75rem]">AI is a tool. People stay in charge.</h2>
              <p className="mt-4 text-lg leading-relaxed text-white/80">
                Code written by AI alone can carry hidden security risks. We never simply rely on AI to do everything:
                every feature is designed, reviewed and tested by a developer.
              </p>
            </div>
            <ul className="grid gap-3 text-[17px]">
              {["Every line of AI-written code reviewed", "Clear rules on what data the AI can see", "Tested before it goes live"].map((t) => (
                <li key={t} className="flex items-center gap-3 rounded-2xl bg-white/[0.07] px-5 py-4">
                  <ShieldCheck className="h-5 w-5 flex-none text-[var(--accent)]" aria-hidden="true" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <Section className="!pt-0">
        <div className="max-w-3xl">
          <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">Questions</h2>
          <div className="mt-2">
            <Faq items={FAQ} />
          </div>
        </div>
      </Section>

      <CtaBand title="Have an idea for AI in your business?" text="Tell us what takes up your team's time and we'll show you what AI can safely take off their plate." />
    </>
  );
}
