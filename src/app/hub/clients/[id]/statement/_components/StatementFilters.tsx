"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Preset = { label: string; from: string; to: string };

const yr = new Date().getFullYear();
const m = new Date().getMonth(); // 0-indexed

function ymd(d: Date) {
  return d.toISOString().slice(0, 10);
}

const PRESETS: Preset[] = [
  { label: "This month", from: ymd(new Date(yr, m, 1)), to: ymd(new Date(yr, m + 1, 0)) },
  { label: "Last month", from: ymd(new Date(yr, m - 1, 1)), to: ymd(new Date(yr, m, 0)) },
  { label: "Last 3 months", from: ymd(new Date(yr, m - 3, 1)), to: ymd(new Date(yr, m + 1, 0)) },
  { label: "Last 6 months", from: ymd(new Date(yr, m - 6, 1)), to: ymd(new Date(yr, m + 1, 0)) },
  { label: "This year", from: `${yr}-01-01`, to: `${yr}-12-31` },
  { label: "SA Tax year", from: `${yr - 1}-03-01`, to: `${yr}-02-28` },
  { label: "All time", from: "", to: "" },
];

export function StatementFilters({ currentFrom, currentTo, clientId }: { currentFrom: string; currentTo: string; clientId: string }) {
  const router = useRouter();
  const [from, setFrom] = useState(currentFrom);
  const [to, setTo] = useState(currentTo);

  function apply(f: string, t: string) {
    const p = new URLSearchParams();
    if (f) p.set("from", f);
    if (t) p.set("to", t);
    const qs = p.toString();
    router.push(`/hub/clients/${clientId}/statement${qs ? `?${qs}` : ""}`);
  }

  return (
    <div className="rounded-xl border border-(--hub-border-light) bg-white p-5 shadow-sm space-y-4">
      <div>
        <p className="text-sm font-semibold text-(--hub-text)">Period</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {PRESETS.map((p) => {
            const active = p.from === currentFrom && p.to === currentTo;
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => { setFrom(p.from); setTo(p.to); apply(p.from, p.to); }}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  active ? "bg-(--primary) text-white" : "border border-(--hub-border-light) text-(--hub-text) hover:bg-black/5"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-(--hub-muted)">From</label>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)}
            className="rounded-md border border-(--hub-border-light) px-3 py-1.5 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-(--hub-muted)">To</label>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)}
            className="rounded-md border border-(--hub-border-light) px-3 py-1.5 text-sm" />
        </div>
        <button
          type="button"
          onClick={() => apply(from, to)}
          className="rounded-md bg-(--primary) px-4 py-1.5 text-sm font-medium text-white hover:opacity-90"
        >
          Apply
        </button>
      </div>
    </div>
  );
}
