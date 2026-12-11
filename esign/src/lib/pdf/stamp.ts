import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import fs from "fs/promises";
import path from "path";
import { STAMP_FIELDS } from "../field-map";
import { AZ_EXPEDITE } from "../az-expedite";

export type StampInput = {
  companyName: string;
  representativeName: string;
  representativeTitle?: string | null;
  mcNumber: string;
  pricingText?: string | null;
  signatureDataUrl: string;
  signedAt: Date;
  /** Date the agreement link was created / sent */
  sentAt: Date;
  smsConsent: boolean;
};

function formatDateParts(d: Date) {
  const day = String(d.getDate());
  const monthYear = d.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  const full = d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const withTime = d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  return { day, monthYear, full, withTime };
}

async function embedSignature(pdfDoc: PDFDocument, dataUrl: string) {
  const match = /^data:image\/(png|jpeg|jpg);base64,(.+)$/i.exec(dataUrl);
  if (!match) throw new Error("Invalid signature image");
  const bytes = Buffer.from(match[2], "base64");
  if (match[1].toLowerCase() === "png") {
    return pdfDoc.embedPng(bytes);
  }
  return pdfDoc.embedJpg(bytes);
}

async function embedKevinSignature(pdfDoc: PDFDocument) {
  const sigPath = path.join(process.cwd(), "public", "templates", "kevin-richard-signature.png");
  const bytes = await fs.readFile(sigPath);
  return pdfDoc.embedPng(bytes);
}

function drawText(
  page: ReturnType<PDFDocument["getPage"]>,
  text: string,
  field: { x: number; y: number; size?: number; maxWidth?: number },
  font: Awaited<ReturnType<PDFDocument["embedFont"]>>
) {
  const size = field.size ?? 10;
  let value = text;
  if (field.maxWidth) {
    while (value.length > 1 && font.widthOfTextAtSize(value, size) > field.maxWidth) {
      value = value.slice(0, -1);
    }
  }
  page.drawText(value, {
    x: field.x,
    y: field.y,
    size,
    font,
    color: rgb(0.05, 0.05, 0.15),
  });
}

export async function stampAgreementPdf(input: StampInput): Promise<Uint8Array> {
  const templatePath = path.join(process.cwd(), "public", "templates", "agreement.pdf");
  const templateBytes = await fs.readFile(templatePath);
  const pdfDoc = await PDFDocument.load(templateBytes);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const pages = pdfDoc.getPages();
  const clientDates = formatDateParts(input.signedAt);
  const sentDates = formatDateParts(input.sentAt);
  const clientSig = await embedSignature(pdfDoc, input.signatureDataUrl);
  const kevinSig = await embedKevinSignature(pdfDoc);

  const page2 = pages[1];
  const page4 = pages[3];
  const page5 = pages[4];

  // Page 2 — use send date for agreement opening date line
  drawText(page2, sentDates.day, STAMP_FIELDS.agreementDay, font);
  drawText(page2, sentDates.monthYear, STAMP_FIELDS.agreementMonthYear, font);
  drawText(page2, input.companyName, STAMP_FIELDS.companyPage2, font);
  if (input.pricingText) {
    drawText(page2, input.pricingText, STAMP_FIELDS.pricing, font);
  }

  // Page 4 — client (left)
  drawText(page4, input.companyName, STAMP_FIELDS.companyPage4, font);
  page4.drawImage(clientSig, {
    x: STAMP_FIELDS.signaturePage4.x,
    y: STAMP_FIELDS.signaturePage4.y,
    width: 180,
    height: 36,
  });
  drawText(page4, input.representativeName, STAMP_FIELDS.namePage4, font);
  if (input.representativeTitle) {
    drawText(page4, input.representativeTitle, STAMP_FIELDS.titlePage4, font);
  }
  drawText(page4, clientDates.full, STAMP_FIELDS.datePage4, font);

  // Page 4 — AZ Expedite / Kevin Richard (right)
  drawText(page4, AZ_EXPEDITE.companyName, STAMP_FIELDS.azCompanyPage4, bold);
  page4.drawImage(kevinSig, {
    x: STAMP_FIELDS.azSignaturePage4.x,
    y: STAMP_FIELDS.azSignaturePage4.y,
    width: 180,
    height: 36,
  });
  drawText(page4, AZ_EXPEDITE.representativeName, STAMP_FIELDS.azNamePage4, font);
  drawText(page4, AZ_EXPEDITE.representativeTitle, STAMP_FIELDS.azTitlePage4, font);
  drawText(page4, sentDates.full, STAMP_FIELDS.azDatePage4, font);

  // Page 5 — POA (client)
  drawText(page5, input.companyName, STAMP_FIELDS.companyPoaIntro, font);
  drawText(page5, input.mcNumber, STAMP_FIELDS.mcPoaIntro, font);
  drawText(page5, input.companyName, STAMP_FIELDS.companyPage5, font);
  page5.drawImage(clientSig, {
    x: STAMP_FIELDS.signaturePage5.x,
    y: STAMP_FIELDS.signaturePage5.y,
    width: 170,
    height: 32,
  });
  drawText(page5, input.representativeName, STAMP_FIELDS.namePage5, font);
  if (input.representativeTitle) {
    drawText(page5, input.representativeTitle, STAMP_FIELDS.titlePage5, font);
  }
  drawText(page5, clientDates.full, STAMP_FIELDS.datePage5, font);

  if (input.smsConsent) {
    const cx = STAMP_FIELDS.smsCheck.x;
    const cy = STAMP_FIELDS.smsCheck.y;
    page5.drawRectangle({
      x: cx,
      y: cy,
      width: 11,
      height: 11,
      borderColor: rgb(0.05, 0.35, 0.15),
      borderWidth: 1.2,
    });
    page5.drawText("X", {
      x: cx + 1.5,
      y: cy + 1.5,
      size: 10,
      font: bold,
      color: rgb(0.05, 0.35, 0.15),
    });
  }

  page5.drawText(`Electronically signed ${clientDates.withTime}.`, {
    x: 56,
    y: 40,
    size: 8,
    font,
    color: rgb(0.35, 0.35, 0.4),
  });

  for (const page of pages) {
    page.drawRectangle({
      x: 56,
      y: 18,
      width: 500,
      height: 14,
      color: rgb(0.94, 0.94, 0.92),
    });
    page.drawText(
      "SIGNED & LOCKED — Electronic signature complete. Further editing is not permitted.",
      {
        x: 60,
        y: 21,
        size: 7,
        font,
        color: rgb(0.35, 0.35, 0.4),
      }
    );
  }

  pdfDoc.setTitle("AZ Expedite - Signed Non-Binding Service Agreement");
  pdfDoc.setAuthor("AZ Expedite LLC E-Signature System");
  pdfDoc.setSubject("Signed agreement - locked against further editing");
  pdfDoc.setKeywords(["signed", "locked", "az-expedite", "e-signature"]);
  pdfDoc.setModificationDate(input.signedAt);
  pdfDoc.setCreationDate(input.sentAt);

  return pdfDoc.save({ useObjectStreams: false });
}

export async function saveSignedPdf(agreementId: string, bytes: Uint8Array) {
  const { saveSignedPdfBytes } = await import("../storage");
  return saveSignedPdfBytes(agreementId, bytes);
}
