import { NextRequest, NextResponse } from "next/server";
import { getSession, toAuthScope } from "@/lib/auth";
import { canAccessClient } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { toNum } from "@/lib/utils";
import { renderStatementPdf, type StatementEntry } from "@/lib/statement-pdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, context: RouteContext) {
  const { id: clientId } = await context.params;
  const { user } = await getSession();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });

  const scope = toAuthScope(user);
  if (!canAccessClient(scope, clientId)) return new NextResponse("Not found", { status: 404 });

  const client = await prisma.client.findUnique({
    where: { id: clientId },
    select: { id: true, companyName: true },
  });
  if (!client) return new NextResponse("Not found", { status: 404 });

  const url = new URL(req.url);
  const fromParam = url.searchParams.get("from");
  const toParam = url.searchParams.get("to");
  const asAttachment = url.searchParams.get("download") === "1";

  const fromDate = fromParam ? new Date(fromParam) : undefined;
  const toDate = toParam ? (() => { const d = new Date(toParam); d.setHours(23, 59, 59, 999); return d; })() : undefined;

  // Build date filter for the period
  const dateFilter = {
    ...(fromDate && { gte: fromDate }),
    ...(toDate && { lte: toDate }),
  };

  // Opening balance = invoiced - paid BEFORE the period start
  let openingBalance = 0;
  if (fromDate) {
    const [prevInvoices, prevPayments] = await Promise.all([
      prisma.invoice.findMany({
        where: { clientId, issueDate: { lt: fromDate }, status: { not: "VOID" } },
        select: { totalAmount: true },
      }),
      prisma.payment.findMany({
        where: { clientId, paidAt: { lt: fromDate } },
        select: { amount: true },
      }),
    ]);
    const prevInvoiced = prevInvoices.reduce((s, i) => s + toNum(i.totalAmount), 0);
    const prevPaid = prevPayments.reduce((s, p) => s + toNum(p.amount), 0);
    openingBalance = prevInvoiced - prevPaid;
  }

  // Invoices in period (not void)
  const invoices = await prisma.invoice.findMany({
    where: {
      clientId,
      status: { not: "VOID" },
      ...(Object.keys(dateFilter).length > 0 && { issueDate: dateFilter }),
    },
    select: { id: true, invoiceNumber: true, issueDate: true, totalAmount: true, status: true },
    orderBy: { issueDate: "asc" },
  });

  // Payments in period
  const payments = await prisma.payment.findMany({
    where: {
      clientId,
      ...(Object.keys(dateFilter).length > 0 && { paidAt: dateFilter }),
    },
    select: { id: true, reference: true, paidAt: true, amount: true, method: true },
    orderBy: { paidAt: "asc" },
  });

  // Merge and sort by date
  const entries: StatementEntry[] = [
    ...invoices.map((inv) => ({
      date: inv.issueDate,
      reference: inv.invoiceNumber,
      description: `Invoice ${inv.invoiceNumber}${inv.status === "OVERDUE" ? " (Overdue)" : ""}`,
      debit: toNum(inv.totalAmount),
      credit: 0,
    })),
    ...payments.map((p) => ({
      date: p.paidAt,
      reference: p.reference ?? "—",
      description: `Payment received${p.method ? ` via ${p.method}` : ""}`,
      debit: 0,
      credit: toNum(p.amount),
    })),
  ].sort((a, b) => a.date.getTime() - b.date.getTime());

  const pdfBytes = await renderStatementPdf({
    clientName: client.companyName,
    fromDate,
    toDate,
    openingBalance,
    entries,
  });

  const safeName = client.companyName.replace(/[^a-z0-9]/gi, "-").toLowerCase();
  const filename = `statement-${safeName}.pdf`;

  return new NextResponse(pdfBytes as unknown as BodyInit, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${asAttachment ? "attachment" : "inline"}; filename="${filename}"`,
    },
  });
}
