import Link from "next/link";
import Image from "next/image";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Facebook, Instagram, Linkedin } from "lucide-react";
import NavClient from "@/components/NavClient";
import { CONTACT, SERVICES, SITE_URL, SOCIALS } from "@/lib/site";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const ORG_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "Ultimate Marketing Smash",
  alternateName: "UMS",
  url: SITE_URL,
  logo: `${SITE_URL}/icon-512.png`,
  slogan: "Your success is our priority",
  telephone: "+27794905070",
  email: CONTACT.email,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Pongola",
    addressRegion: "KwaZulu-Natal",
    addressCountry: "ZA",
  },
  areaServed: ["KwaZulu-Natal", "South Africa", "International"],
  sameAs: [SOCIALS.facebook, SOCIALS.instagram, SOCIALS.linkedin],
  makesOffer: SERVICES.map((s) => ({
    "@type": "Offer",
    itemOffered: { "@type": "Service", name: s.label, description: s.blurb, url: `${SITE_URL}${s.href}` },
  })),
};

const footerLink = "text-black/70 hover:text-[var(--primary-text)]";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${jakarta.variable} ums-site`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG_JSON_LD) }}
      />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-100 focus:rounded-md focus:bg-[var(--primary-deep)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-50 h-[72px] border-b border-black/6 bg-white/90 backdrop-blur">
        <div className="ums-wrap flex h-full items-center justify-between gap-6">
          <Link href="/" className="flex items-center gap-3" aria-label="Ultimate Marketing Smash home">
            <Image src="/icon-192.png" alt="" width={40} height={40} className="h-10 w-10" priority />
            <span className="leading-tight">
              <span className="block text-[15px] font-extrabold md:text-base">
                Ultimate Marketing <span className="text-[var(--primary)]">Smash</span>
              </span>
              <span className="block text-[10px] uppercase tracking-[0.2em] text-black/60">Your success is our priority</span>
            </span>
          </Link>
          <NavClient />
        </div>
      </header>

      <main id="main-content">{children}</main>

      <div className="ums-stripe h-1" />
      <footer className="bg-white py-14">
        <div className="ums-wrap grid gap-10 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" aria-label="Ultimate Marketing Smash home" className="inline-block">
              <Image src="/icon-192.png" alt="" width={36} height={36} className="h-9 w-9" />
            </Link>
            <p className="text-black/70">
              Digital marketing, software development and IT for businesses in South Africa and internationally.
            </p>
            <div className="flex items-center gap-1">
              <a href={SOCIALS.facebook} aria-label="Facebook" target="_blank" rel="noreferrer" className="rounded-lg p-2 text-[var(--primary-text)] hover:bg-black/5">
                <Facebook className="h-5 w-5" />
              </a>
              <a href={SOCIALS.instagram} aria-label="Instagram" target="_blank" rel="noreferrer" className="rounded-lg p-2 text-[var(--primary-text)] hover:bg-black/5">
                <Instagram className="h-5 w-5" />
              </a>
              <a href={SOCIALS.linkedin} aria-label="LinkedIn" target="_blank" rel="noreferrer" className="rounded-lg p-2 text-[var(--primary-text)] hover:bg-black/5">
                <Linkedin className="h-5 w-5" />
              </a>
            </div>
          </div>

          <nav aria-label="Services" className="flex flex-col gap-2">
            <span className="font-bold">Services</span>
            {SERVICES.map((s) => (
              <Link key={s.href} href={s.href} className={footerLink}>
                {s.label}
              </Link>
            ))}
          </nav>

          <nav aria-label="Company" className="flex flex-col gap-2">
            <span className="font-bold">Company</span>
            <Link href="/work" className={footerLink}>Work &amp; case studies</Link>
            <Link href="/about" className={footerLink}>About</Link>
            <Link href="/contact" className={footerLink}>Contact</Link>
            <Link href="/login" className={footerLink}>Team login</Link>
          </nav>

          <div className="flex flex-col gap-2">
            <span className="font-bold">Get in touch</span>
            <a href={CONTACT.phoneHref} className={`${footerLink} plausible-event-name=Call`}>{CONTACT.phoneDisplay}</a>
            <a href={CONTACT.whatsappHref} target="_blank" rel="noreferrer" className={`${footerLink} plausible-event-name=WhatsApp`}>WhatsApp</a>
            <a href={CONTACT.emailHref} className={`${footerLink} break-all`}>{CONTACT.email}</a>
            <span className="text-black/70">{CONTACT.location} · working internationally</span>
          </div>
        </div>

        <div className="ums-wrap mt-10 flex flex-col items-start justify-between gap-3 text-xs text-black/60 md:flex-row md:items-center">
          <p>© {new Date().getFullYear()} Ultimate Marketing Smash (Pty) Ltd. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacy" className="hover:text-black">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-black">Terms of Service</Link>
            <span>YOUR SUCCESS IS OUR PRIORITY</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
