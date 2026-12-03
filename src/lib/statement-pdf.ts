import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import fs from "fs/promises";
import path from "path";
import { toNum } from "@/lib/utils";
import { sanitize } from "@/lib/document-pdf";

function fmtDate(d: Date) {
  return d.toLocaleDateString("en-ZA", { day: "2-digit", month: "short", year: "numeric" });
}

function fmtMoney(n: number) {
  return `R ${n.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export type StatementEntry = {
  date: Date;
  reference: string;
  description: string;
  debit: number;   // invoice amount
  credit: number;  // payment amount
};

export type StatementInput = {
  clientName: string;
  fromDate?: Date;
  toDate?: Date;
  openingBalance: number;
  entries: StatementEntry[];
};

export async function renderStatementPdf(doc: StatementInput): Promise<Uint8Array> {
  const primaryBlue = rgb(0.0, 0.46, 0.78);
  const accentBlue = rgb(0.0, 0.71, 0.87);
  const textDark = rgb(0.07, 0.07, 0.07);
  const textMuted = rgb(0.35, 0.35, 0.35);
  const redColor = rgb(0.72, 0.1, 0.1);

  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const addPage = () => pdfDoc.addPage([595.28, 841.89]); // A4
  let page = addPage();
  const { width, height } = page.getSize();
  const margin = 50;

  // --- HEADER ---
  const logoPath = path.join(process.cwd(), "public", "ums-logo-icon.png");
  const logoTargetH = 42;
  let logoW = 42;
  const logoX = margin;
  const logoY = height - margin - logoTargetH;

  try {
    const logoBytes = await fs.readFile(logoPath);
    const img = await pdfDoc.embedPng(logoBytes);
    const scaled = img.scale(logoTargetH / img.height);
    logoW = scaled.width;
    page.drawImage(img, { x: logoX, y: logoY, width: logoW, height: logoTargetH });
  } catch {
    page.drawRectangle({ x: logoX, y: logoY, width: logoW, height: logoTargetH, color: primaryBlue });
    page.drawText("UMS", { x: logoX + 8, y: logoY + 14, size: 14, font: fontBold, color: rgb(1, 1, 1) });
  }

  const leftX = logoX + logoW + 14;
  let y = height - margin - 6;

  page.drawText("ULTIMATE MARKETING SMASH", { x: leftX, y, size: 14, font: fontBold, color: textDark }); y -= 16;
  page.drawText("(PTY) LTD.", { x: leftX, y, size: 10, font: fontBold, color: textDark }); y -= 14;
  page.drawText("447 Suikerbekkie Avenue", { x: leftX, y, size: 10, font, color: textMuted }); y -= 12;
  page.drawText("Pongola, KZN, 3170 · South Africa", { x: leftX, y, size: 10, font, color: textMuted }); y -= 12;
  page.drawText("Phone: +27 79 490 5070", { x: leftX, y, size: 10, font, color: textMuted }); y -= 12;
  page.drawText("Email: Manager@ultimatemarketingsmash.com", { x: leftX, y, size: 10, font, color: textMuted });

  // Right: STATEMENT OF ACCOUNT title + meta
  const metaRightX = width - margin;
  const titleText = "STATEMENT";
  const titleW = fontBold.widthOfTextAtSize(titleText, 22);
  page.drawText(titleText, { x: metaRightX - titleW, y: height - margin - 4, size: 22, font: fontBold, color: primaryBlue });

  let metaY = height - margin - 30;
  const drawMeta = (label: string, value: string) => {
    const lw = font.widthOfTextAtSize(label, 10);
    const vw = fontBold.widthOfTextAtSize(value, 10);
    page.drawText(label, { x: metaRightX - vw - 6 - lw, y: metaY, size: 10, font, color: textMuted });
    page.drawText(value, { x: metaRightX - vw, y: metaY, size: 10, font: fontBold, color: textDark });
    metaY -= 14;
  };

  drawMeta("Client:", sanitize(doc.clientName));
  if (doc.fromDate) drawMeta("From:", fmtDate(doc.fromDate));
  if (doc.toDate) drawMeta("To:", fmtDate(doc.toDate));
  drawMeta("Printed:", fmtDate(new Date()));

  // Divider
  const dividerY = y - 20;
  page.drawLine({ start: { x: margin, y: dividerY }, end: { x: width - margin, y: dividerY }, thickness: 3, color: accentBlue });

  // --- Opening balance ---
  let tableY = dividerY - 30;
  page.drawText("STATEMENT OF ACCOUNT", { x: margin, y: tableY + 14, size: 11, font: fontBold, color: primaryBlue });
  page.drawText(sanitize(doc.clientName), { x: margin, y: tableY, size: 11, font: fontBold, color: textDark });

  // --- TABLE ---
  const tLeft = margin;
  const tRight = width - margin;
  const tWidth = tRight - tLeft;

  // Column x positions (right edges for numeric cols, left edge for text cols)
  const dateColW = 72;
  const refColW = 68;
  const descRight = tRight - 180;
  const debitRight = tRight - 100;
  const creditRight = tRight - 40;
  const balRight = tRight - 4;

  const headerH = 20;
  let rowY = tableY - 28;

  const drawTableHeader = (pg: typeof page, startY: number): number => {
    pg.drawRectangle({ x: tLeft, y: startY - headerH, width: tWidth, height: headerH, color: primaryBlue });
    const hy = startY - headerH + 6;
    const hOpts = { size: 9, font: fontBold, color: rgb(1, 1, 1) };
    pg.drawText("DATE", { x: tLeft + 4, y: hy, ...hOpts });
    pg.drawText("REFERENCE", { x: tLeft + dateColW + 4, y: hy, ...hOpts });
    pg.drawText("DESCRIPTION", { x: tLeft + dateColW + refColW + 4, y: hy, ...hOpts });
    const dh = "DEBIT (Invoiced)";
    pg.drawText(dh, { x: debitRight - fontBold.widthOfTextAtSize(dh, 9), y: hy, ...hOpts });
    const ch = "CREDIT (Paid)";
    pg.drawText(ch, { x: creditRight - fontBold.widthOfTextAtSize(ch, 9), y: hy, ...hOpts });
    const bh = "BALANCE";
    pg.drawText(bh, { x: balRight - fontBold.widthOfTextAtSize(bh, 9), y: hy, ...hOpts });
    return startY - headerH - 2;
  };

  rowY = drawTableHeader(page, rowY);

  // Opening balance row
  let runningBalance = doc.openingBalance;
  const drawRow = (
    pg: typeof page,
    ry: number,
    dateStr: string,
    ref: string,
    desc: string,
    debit: number | null,
    credit: number | null,
    balance: number,
    bold = false,
    shade = false,
  ) => {
    if (shade) {
      pg.drawRectangle({ x: tLeft, y: ry - 14, width: tWidth, height: 18, color: rgb(0.95, 0.95, 0.95) });
    }
    const f = bold ? fontBold : font;
    const textColor = bold ? textDark : textDark;
    const ry2 = ry - 10;
    pg.drawText(sanitize(dateStr), { x: tLeft + 4, y: ry2, size: 9, font: f, color: textColor });
    pg.drawText(sanitize(ref), { x: tLeft + dateColW + 4, y: ry2, size: 9, font: f, color: textColor });

    // Clip description to available width
    const descMaxW = descRight - (tLeft + dateColW + refColW + 4) - 4;
    let descText = sanitize(desc);
    while (descText.length > 0 && font.widthOfTextAtSize(descText, 9) > descMaxW) {
      descText = descText.slice(0, -1);
    }
    pg.drawText(descText, { x: tLeft + dateColW + refColW + 4, y: ry2, size: 9, font: f, color: textColor });

    if (debit !== null && debit > 0) {
      const t = fmtMoney(debit);
      pg.drawText(t, { x: debitRight - font.widthOfTextAtSize(t, 9), y: ry2, size: 9, font, color: textDark });
    }
    if (credit !== null && credit > 0) {
      const t = fmtMoney(credit);
      pg.drawText(t, { x: creditRight - font.widthOfTextAtSize(t, 9), y: ry2, size: 9, font, color: rgb(0.1, 0.5, 0.2) });
    }

    const balText = fmtMoney(Math.abs(balance));
    const balColor = balance > 0 ? redColor : balance < 0 ? rgb(0.1, 0.5, 0.2) : textMuted;
    pg.drawText(balText, { x: balRight - fontBold.widthOfTextAtSize(balText, 9), y: ry2, size: 9, font: fontBold, color: balColor });
  };

  // Opening balance row
  if (doc.openingBalance !== 0) {
    rowY -= 2;
    drawRow(page, rowY, "", "", "Opening balance", null, null, runningBalance, true, true);
    rowY -= 20;
  }

  for (const entry of doc.entries) {
    if (rowY < margin + 100) {
      // New page
      page = addPage();
      rowY = height - margin;
      rowY = drawTableHeader(page, rowY);
    }

    rowY -= 2;
    runningBalance += entry.debit - entry.credit;
    drawRow(page, rowY, fmtDate(entry.date), entry.reference, entry.description, entry.debit || null, entry.credit || null, runningBalance);
    rowY -= 20;

    // Thin separator
    page.drawLine({ start: { x: tLeft, y: rowY + 18 }, end: { x: tRight, y: rowY + 18 }, thickness: 0.3, color: rgb(0.85, 0.85, 0.85) });
  }

  // --- Closing balance box ---
  if (rowY < margin + 80) {
    page = addPage();
    rowY = height - margin;
  }

  const boxTopY = rowY - 10;
  const boxW = 240;
  const boxX = tRight - boxW;

  page.drawLine({ start: { x: boxX, y: boxTopY }, end: { x: tRight, y: boxTopY }, thickness: 3, color: accentBlue });

  const closingLabel = "CLOSING BALANCE:";
  const closingValue = fmtMoney(Math.abs(runningBalance));
  const statusText = runningBalance > 0 ? "Amount due" : runningBalance < 0 ? "Credit on account" : "Fully settled";
  const closingColor = runningBalance > 0 ? redColor : runningBalance < 0 ? rgb(0.1, 0.5, 0.2) : textMuted;

  page.drawText(closingLabel, { x: boxX + 8, y: boxTopY - 18, size: 10, font: fontBold, color: textMuted });
  const cvW = fontBold.widthOfTextAtSize(closingValue, 14);
  page.drawText(closingValue, { x: tRight - cvW, y: boxTopY - 20, size: 14, font: fontBold, color: closingColor });
  const svW = font.widthOfTextAtSize(statusText, 9);
  page.drawText(statusText, { x: tRight - svW, y: boxTopY - 36, size: 9, font, color: closingColor });

  // Footer divider + banking
  const footerY = boxTopY - 70;
  page.drawLine({ start: { x: margin, y: footerY }, end: { x: width - margin, y: footerY }, thickness: 3, color: accentBlue });

  let fy = footerY - 20;
  const fh = (t: string) => { page.drawText(t, { x: margin, y: fy, size: 10, font: fontBold, color: primaryBlue }); fy -= 16; };
  const fl = (t: string) => { page.drawText(t, { x: margin, y: fy, size: 10, font, color: textMuted }); fy -= 12; };

  fh("BANKING DETAILS");
  fl("Acc Holder: Ultimate Marketing Smash (Pty) Ltd");
  fl("Bank: First National Bank (FNB)   Acc No: 63067511387   Branch Code: 250655");
  fl("Queries: Manager@ultimatemarketingsmash.com   Phone: +27 79 490 5070");

  return pdfDoc.save();
}
