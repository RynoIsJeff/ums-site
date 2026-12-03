import { getSession, toAuthScope } from "@/lib/auth";
import { canAccessClient } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { Breadcrumbs } from "@/app/hub/_components/Breadcrumbs";
import { StatementFilters } from "./_components/StatementFilters";
import { toNum } from "@/lib/utils";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function fmt(n: number) {
  return `R ${n.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default async function ClientStatementPage({ params, searchParams }: PageProps) {
  const { id: clientId } = await params;
  const { user } = await getSession();
  if (!user) return null;

  const scope = toAuthScope(user);
  if (!canAccessClient(scope, clientId)) return null;

  const client = await prisma.client.findUnique({
    where: { id: clientId },
    select: { id: true, companyName: true },
  });
  if (!client) return null;

  const raw = await searchParams;
  const fromParam = raw.from as string | undefined;
  const toParam = raw.to as string | undefined;

  const fromDate = fromParam ? new Date(fromParam) : undefined;
  const toDate = toParam ? (() => { const d = new Date(toParam); d.setHours(23, 59, 59, 999); return d; })() : undefined;

  const dateFilter = {
    ...(fromDate && { gte: fromDate }),
    ...(toDate && { lte: toDate }),
  };
  const hasDateFilter = Object.keys(dateFilter).length > 0;

  // Opening balance before period
  let openingBalance = 0;
  if (fromDate) {
    const [prevInv, prevPay] = await Promise.all([
      prisma.invoice.findMany({ where: { clientId, issueDate: { lt: fromDate }, status: { not: "VOID" } }, select: { totalAmount: true } }),
      prisma.payment.findMany({ where: { clientId, paidAt: { lt: fromDate } }, select: { amount: true } }),
    ]);
    openingBalance = prevInv.reduce((s, i) => s + toNum(i.totalAmount), 0) - prevPay.reduce((s, p) => s + toNum(p.amount), 0);
  }

  const [invoices, payments] = await Promise.all([
    prisma.invoice.findMany({
      where: { clientId, status: { not: "VOID" }, ...(hasDateFilter && { issueDate: dateFilter }) },
      select: { id: true, invoiceNumber: true, issueDate: true, dueDate: true, totalAmount: true, status: true },
      orderBy: { issueDate: "asc" },
    }),
    prisma.payment.findMany({
      where: { clientId, ...(hasDateFilter && { paidAt: dateFilter }) },
      select: { id: true, reference: true, paidAt: true, amount: true, method: true },
      orderBy: { paidAt: "asc" },
    }),
  ]);

  // Merge & sort
  type Row = { date: Date; ref: string; desc: string; debit: number; credit: number; balance: number; type: "invoice" | "payment" };
  const rows: Row[] = [];
  let running = openingBalance;

  const merged = [
    ...invoices.map((i) => ({ date: i.issueDate, ref: i.invoiceNumber, desc: `Invoice ${i.invoiceNumber}`, debit: toNum(i.totalAmount), credit: 0, type: "invoice" as const, status: i.status })),
    ...payments.map((p) => ({ date: p.paidAt, ref: p.reference ?? "—", desc: `Payment${p.method ? ` via ${p.method}` : ""}`, debit: 0, credit: toNum(p.amount), type: "payment" as const, status: "" })),
  ].sort((a, b) => a.date.getTime() - b.date.getTime());

  for (const r of merged) {
    running += r.debit - r.credit;
    rows.push({ date: r.date, ref: r.ref, desc: r.desc, debit: r.debit, credit: r.credit, balance: running, type: r.type });
  }

  const closingBalance = running;
  const pdfParams = new URLSearchParams();
  if (fromParam) pdfParams.set("from", fromParam);
  if (toParam) pdfParams.set("to", toParam);
  const pdfQs = pdfParams.toString() ? `?${pdfParams.toString()}` : "";

  return (
    <section className="py-10">
      <div className="mb-6">
        <Breadcrumbs items={[
          { label: "Hub", href: "/hub" },
          { label: "Clients", href: "/hub/clients" },
          { label: client.companyName, href: `/hub/clients/${clientId}` },
          { label: "Statement" },
        ]} />
      </div>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Statement of Account</h1>
          <p className="mt-1 text-sm text-(--hub-muted)">{client.companyName}</p>
        </div>
        <div className="flex gap-2">
          <a
            href={`/api/hub/clients/${clientId}/statement${pdfQs}`}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md border border-(--hub-border-light) px-4 py-2 text-sm font-medium text-(--hub-text) hover:bg-black/5"
          >
            View PDF
          </a>
          <a
            href={`/api/hub/clients/${clientId}/statement${pdfQs ? pdfQs + "&download=1" : "?download=1"}`}
            download
            className="rounded-md bg-(--primary) px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            Download PDF
          </a>
        </div>
      </div>

      {/* Date filter */}
      <StatementFilters currentFrom={fromParam ?? ""} currentTo={toParam ?? ""} clientId={clientId} />

      {/* Summary KPIs */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-(--hub-border-light) bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-(--hub-muted)">Total invoiced</p>
          <p className="mt-2 text-2xl font-bold text-(--hub-text)">{fmt(invoices.reduce((s, i) => s + toNum(i.totalAmount), 0))}</p>
        </div>
        <div className="rounded-xl border border-(--hub-border-light) bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-(--hub-muted)">Total paid</p>
          <p className="mt-2 text-2xl font-bold text-green-600">{fmt(payments.reduce((s, p) => s + toNum(p.amount), 0))}</p>
        </div>
        <div className="rounded-xl border border-(--hub-border-light) bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-(--hub-muted)">Closing balance</p>
          <p className={`mt-2 text-2xl font-bold ${closingBalance > 0 ? "text-red-600" : closingBalance < 0 ? "text-green-600" : "text-(--hub-muted)"}`}>
            {fmt(Math.abs(closingBalance))}
          </p>
          <p className="mt-1 text-xs text-(--hub-muted)">
            {closingBalance > 0 ? "Amount due" : closingBalance < 0 ? "Credit on account" : "Fully settled"}
          </p>
        </div>
      </div>

      {/* Transactions table */}
      <div className="mt-6 rounded-xl border border-(--hub-border-light) bg-white shadow-sm overflow-hidden">
        <div className="p-5 border-b border-(--hub-border-light)">
          <h2 className="font-semibold text-(--hub-text)">Transactions</h2>
          {fromDate && toDate && (
            <p className="mt-1 text-xs text-(--hub-muted)">
              {fromDate.toLocaleDateString("en-ZA", { dateStyle: "medium" })} – {toDate.toLocaleDateString("en-ZA", { dateStyle: "medium" })}
            </p>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="hub-table min-w-[700px]">
            <thead>
              <tr>
                <th>Date</th>
                <th>Reference</th>
                <th>Description</th>
                <th className="text-right">Debit (invoiced)</th>
                <th className="text-right">Credit (paid)</th>
                <th className="text-right">Balance</th>
              </tr>
            </thead>
            <tbody>
              {openingBalance !== 0 && (
                <tr className="bg-black/2 font-medium">
                  <td className="text-(--hub-muted)">—</td>
                  <td className="text-(--hub-muted)">—</td>
                  <td className="text-(--hub-muted)">Opening balance</td>
                  <td />
                  <td />
                  <td className={`text-right font-bold ${openingBalance > 0 ? "text-red-600" : "text-green-600"}`}>{fmt(Math.abs(openingBalance))}</td>
                </tr>
              )}
              {rows.length === 0 && (
                <tr><td colSpan={6} className="text-center text-(--hub-muted) py-6">No transactions in this period.</td></tr>
              )}
              {rows.map((row, i) => (
                <tr key={i} className={row.type === "payment" ? "bg-green-50/50" : ""}>
                  <td className="text-(--hub-muted)">{row.date.toLocaleDateString("en-ZA", { dateStyle: "medium" })}</td>
                  <td className="font-medium text-(--hub-text)">{row.ref}</td>
                  <td className="text-(--hub-muted)">{row.desc}</td>
                  <td className="text-right text-(--hub-text)">{row.debit > 0 ? fmt(row.debit) : ""}</td>
                  <td className="text-right text-green-700">{row.credit > 0 ? fmt(row.credit) : ""}</td>
                  <td className={`text-right font-semibold ${row.balance > 0 ? "text-red-600" : row.balance < 0 ? "text-green-600" : "text-(--hub-muted)"}`}>
                    {fmt(Math.abs(row.balance))}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-(--hub-border-light) font-semibold">
                <td colSpan={3} className="text-(--hub-text)">Closing balance</td>
                <td />
                <td />
                <td className={`text-right text-lg font-bold ${closingBalance > 0 ? "text-red-600" : closingBalance < 0 ? "text-green-600" : "text-(--hub-muted)"}`}>
                  {fmt(Math.abs(closingBalance))}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </section>
  );
}
