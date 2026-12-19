"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X } from "lucide-react";
import { SERVICES } from "@/lib/site";

const NAV_ITEMS = [
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function NavClient() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const servicesRef = useRef<HTMLDivElement>(null);

  const closeAll = () => {
    setOpen(false);
    setServicesOpen(false);
  };

  // Close the services dropdown on outside click or Escape
  useEffect(() => {
    if (!servicesOpen) return;
    const onClick = (e: MouseEvent) => {
      if (servicesRef.current && !servicesRef.current.contains(e.target as Node)) setServicesOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setServicesOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [servicesOpen]);

  // While the mobile menu is open: Escape closes it and the page behind doesn't scroll
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const servicesActive = SERVICES.some((s) => isActive(pathname, s.href));
  const linkClass = (active: boolean) =>
    `text-[15px] font-medium transition-colors hover:text-[var(--primary-text)] ${active ? "text-[var(--primary-text)]" : "text-black/85"}`;

  return (
    <>
      {/* DESKTOP */}
      <nav className="hidden items-center gap-7 md:flex" aria-label="Main">
        <div className="relative" ref={servicesRef}>
          <button
            type="button"
            className={`inline-flex items-center gap-1 ${linkClass(servicesActive)}`}
            aria-expanded={servicesOpen}
            aria-controls="services-menu"
            onClick={() => setServicesOpen((v) => !v)}
          >
            Services <ChevronDown className="h-4 w-4" aria-hidden="true" />
          </button>
          {servicesOpen && (
            <div
              id="services-menu"
              className="absolute left-1/2 top-full z-50 mt-3 w-80 -translate-x-1/2 rounded-2xl border border-black/8 bg-white p-2 shadow-[0_18px_50px_rgba(3,3,3,0.12)]"
            >
              {SERVICES.map((s) => (
                <Link
                  key={s.href}
                  href={s.href}
                  onClick={closeAll}
                  className="flex items-start justify-between gap-3 rounded-xl px-4 py-3 hover:bg-[var(--tint)]"
                  aria-current={isActive(pathname, s.href) ? "page" : undefined}
                >
                  <span>
                    <span className="block font-bold">{s.label}</span>
                    <span className="block text-sm text-black/65">{s.blurb}</span>
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={linkClass(isActive(pathname, item.href))}
            aria-current={isActive(pathname, item.href) ? "page" : undefined}
          >
            {item.label}
          </Link>
        ))}
        <Link href="/contact" className="ums-btn !px-5 !py-3 text-[15px] plausible-event-name=Start+Project">
          Start a project
        </Link>
      </nav>

      {/* MOBILE TOGGLE */}
      <button
        type="button"
        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-black/10 text-black/75 md:hidden"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-expanded={open}
        aria-controls="mobile-menu"
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* MOBILE PANEL — sits directly under the 72px header. Rendered outside the header (into the
          site wrapper, which carries the site font), because the header's backdrop blur would
          otherwise trap this fixed panel inside the header's 72px box. */}
      {open &&
        createPortal(
          <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-[72px] z-40 overflow-y-auto border-t border-black/5 bg-white md:hidden">
            <nav className="ums-wrap flex flex-col gap-1 py-4" aria-label="Mobile">
              <p className="px-3 pb-1 pt-2 text-xs font-bold uppercase tracking-[0.14em] text-black/55">Services</p>
              {SERVICES.map((s) => (
                <Link
                  key={s.href}
                  href={s.href}
                  onClick={closeAll}
                  className={`rounded-xl px-3 py-3 text-base ${isActive(pathname, s.href) ? "bg-[var(--tint)] font-bold" : "font-medium"}`}
                >
                  {s.label}
                </Link>
              ))}
              <div className="my-2 h-px bg-black/8" />
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeAll}
                  className={`rounded-xl px-3 py-3 text-base ${isActive(pathname, item.href) ? "bg-[var(--tint)] font-bold" : "font-medium"}`}
                >
                  {item.label}
                </Link>
              ))}
              <Link href="/contact" className="ums-btn mt-4" onClick={closeAll}>
                Start a project
              </Link>
            </nav>
          </div>,
          document.querySelector(".ums-site") ?? document.body,
        )}
    </>
  );
}
