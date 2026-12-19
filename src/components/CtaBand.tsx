import Link from "next/link";
import { CONTACT } from "@/lib/site";

type CtaBandProps = {
  title?: string;
  text?: string;
};

export default function CtaBand({
  title = "Ready to grow your business?",
  text = "Tell us what you need. No public pricing: we scope to your business and reply with clear next steps.",
}: CtaBandProps) {
  return (
    <section className="bg-[var(--tint)] py-16 md:py-20">
      <div className="ums-wrap flex flex-wrap items-center justify-between gap-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">{title}</h2>
          <p className="mt-3 text-lg text-black/70">{text}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/contact" className="ums-btn plausible-event-name=Start+Project">
            Start a project
          </Link>
          <a href={CONTACT.whatsappHref} className="ums-btn-outline plausible-event-name=WhatsApp" target="_blank" rel="noreferrer">
            WhatsApp us
          </a>
        </div>
      </div>
    </section>
  );
}
