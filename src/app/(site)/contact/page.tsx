import { Phone, MessageCircle, Mail, MapPin } from "lucide-react";
import ContactClient from "./ContactClient";
import { CONTACT } from "@/lib/site";

export const metadata = {
  title: "Contact — Start a Project | UMS",
  description:
    "Talk to Ultimate Marketing Smash about digital marketing, web, app and software development, AI development or IT support. Call, WhatsApp or send a message.",
  alternates: { canonical: "/contact" },
  openGraph: {
    images: ["/og?title=Start%20a%20project&subtitle=Your%20success%20is%20our%20priority"],
  },
};

const SERVICE_KEYS: Record<string, string> = {
  marketing: "Digital marketing",
  development: "Website, app or software",
  ai: "AI development",
  it: "IT support",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const { service } = await searchParams;
  const defaultService = (service && SERVICE_KEYS[service]) || "Not sure yet";

  return (
    <section className="bg-white py-16 md:py-20">
      <div className="ums-wrap ums-fade grid gap-14 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <span className="ums-eyebrow">Let&apos;s talk</span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight md:text-6xl">Start a project</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-black/70">
            Tell us what you need help with. We&apos;ll reply with clear next steps, not a boilerplate quote.
          </p>
          <ContactClient services={Object.values(SERVICE_KEYS)} defaultService={defaultService} />
        </div>

        <aside className="ums-dark h-fit rounded-[1.75rem] p-7 md:p-9">
          <h2 className="text-2xl font-extrabold">Prefer to talk?</h2>
          <p className="mt-2 text-white/75">Call or WhatsApp us, or send an email.</p>
          <ul className="mt-6 grid gap-3">
            <li>
              <a href={CONTACT.phoneHref} className="flex items-center gap-3 rounded-2xl bg-white/[0.07] px-4 py-4 hover:bg-white/[0.12] plausible-event-name=Call">
                <Phone className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
                <span><span className="block text-sm text-white/65">Call</span><span className="font-bold">{CONTACT.phoneDisplay}</span></span>
              </a>
            </li>
            <li>
              <a href={CONTACT.whatsappHref} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-2xl bg-white/[0.07] px-4 py-4 hover:bg-white/[0.12] plausible-event-name=WhatsApp">
                <MessageCircle className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
                <span><span className="block text-sm text-white/65">WhatsApp</span><span className="font-bold">{CONTACT.phoneDisplay}</span></span>
              </a>
            </li>
            <li>
              <a href={CONTACT.emailHref} className="flex items-center gap-3 rounded-2xl bg-white/[0.07] px-4 py-4 hover:bg-white/[0.12]">
                <Mail className="h-5 w-5 flex-none text-[var(--accent)]" aria-hidden="true" />
                <span className="min-w-0"><span className="block text-sm text-white/65">Email</span><span className="block break-all font-bold">{CONTACT.email}</span></span>
              </a>
            </li>
            <li className="flex items-center gap-3 rounded-2xl bg-white/[0.07] px-4 py-4">
              <MapPin className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              <span><span className="block text-sm text-white/65">Based in</span><span className="font-bold">{CONTACT.location}</span><span className="block text-sm text-white/65">Working locally and internationally</span></span>
            </li>
          </ul>
        </aside>
      </div>
    </section>
  );
}
