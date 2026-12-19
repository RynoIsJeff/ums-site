import Link from "next/link";
import { CONTACT } from "@/lib/site";

export const metadata = {
  title: "Thanks — UMS",
  description: "We've received your message. We'll be in touch shortly.",
  robots: { index: false },
};

export default function ThankYou() {
  return (
    <section className="bg-white py-24 md:py-32">
      <div className="ums-wrap ums-fade max-w-2xl text-center">
        <span className="ums-eyebrow">Message sent</span>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight md:text-5xl">Thanks, we got it!</h1>
        <p className="mt-4 text-lg text-black/70">
          We&apos;ll read your message and get back to you with next steps. Need us sooner? Call or WhatsApp{" "}
          <a className="ums-link" href={CONTACT.whatsappHref} target="_blank" rel="noreferrer">{CONTACT.phoneDisplay}</a>.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="ums-btn">Back to home</Link>
          <Link href="/work" className="ums-btn-outline">See our work</Link>
        </div>
      </div>
    </section>
  );
}
