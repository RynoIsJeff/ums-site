"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  services: string[];
  defaultService: string;
};

export default function ContactClient({ services, defaultService }: Props) {
  const [state, setState] = useState<"idle" | "sending" | "err">("idle");
  const [err, setErr] = useState("");
  const router = useRouter();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    setErr("");
    const form = e.currentTarget;
    const field = (name: string) => (form.elements.namedItem(name) as HTMLInputElement | null)?.value ?? "";
    const data = {
      name: field("name"),
      email: field("email"),
      intent: field("intent"),
      message: field("message"),
      hp: field("hp"),
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({ ok: false, error: "Network error" }));
      if (json.ok) {
        window.plausible?.("Contact Form Sent", { props: { service: data.intent } });
        router.push("/thank-you");
        return;
      }
      setState("err");
      setErr(json.error || "Something went wrong. Please try again, or call or WhatsApp us.");
    } catch {
      setState("err");
      setErr("Something went wrong. Please try again, or call or WhatsApp us.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-10 grid max-w-xl gap-5" noValidate={false}>
      <div className="grid gap-2">
        <label htmlFor="name" className="text-sm font-bold">Name</label>
        <input id="name" name="name" className="ums-field" autoComplete="name" required minLength={2} />
      </div>
      <div className="grid gap-2">
        <label htmlFor="email" className="text-sm font-bold">Email</label>
        <input id="email" name="email" type="email" className="ums-field" autoComplete="email" required />
      </div>
      <div className="grid gap-2">
        <label htmlFor="intent" className="text-sm font-bold">What do you need help with?</label>
        <select id="intent" name="intent" className="ums-field" defaultValue={defaultService}>
          {services.map((s) => (
            <option key={s}>{s}</option>
          ))}
          <option>Not sure yet</option>
        </select>
      </div>
      <div className="grid gap-2">
        <label htmlFor="message" className="text-sm font-bold">Tell us a bit more</label>
        <textarea
          id="message"
          name="message"
          rows={6}
          className="ums-field"
          required
          minLength={10}
          aria-describedby="message-hint"
        />
        <p id="message-hint" className="text-sm text-black/60">Your goals, timing and anything we should know.</p>
      </div>
      {/* honeypot — name not "company" so browsers don't autofill and trigger skip-send */}
      <input name="hp" type="text" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
      <button type="submit" disabled={state === "sending"} className="ums-btn justify-self-start">
        {state === "sending" ? "Sending..." : "Send message"}
      </button>
      <p role="status" aria-live="polite" className="text-sm text-red-700">
        {state === "err" ? err : ""}
      </p>
    </form>
  );
}

declare global {
  interface Window {
    plausible?: (event: string, options?: { props?: Record<string, string> }) => void;
  }
}
