/**
 * Field positions for AZ Expedite Non-Binding Service Agreement (Letter 612×792).
 * PDF coords: origin bottom-left (pdf-lib / PDF.js transform).
 * Overlay coords: percentages from top-left of the rendered page.
 */

export const PAGE_WIDTH = 612;
export const PAGE_HEIGHT = 792;

export type PdfPointField = {
  pageIndex: number; // 0-based
  x: number;
  y: number;
  size?: number;
  maxWidth?: number;
};

export type OverlayField = {
  pageIndex: number;
  name: string;
  left: number; // %
  top: number; // %
  width: number; // %
  height: number; // %
  type: "text" | "signature" | "readonly";
  placeholder?: string;
  fontSize?: number;
};

/** Convert PDF bottom-left point to CSS top-% for overlays */
export function pdfYToTopPercent(y: number, fieldHeight = 18): number {
  return ((PAGE_HEIGHT - y - fieldHeight) / PAGE_HEIGHT) * 100;
}

export function pdfXToLeftPercent(x: number): number {
  return (x / PAGE_WIDTH) * 100;
}

export function pdfWToWidthPercent(w: number): number {
  return (w / PAGE_WIDTH) * 100;
}

export function pdfHToHeightPercent(h: number): number {
  return (h / PAGE_HEIGHT) * 100;
}

/** HTML overlay boxes aligned to blanks on pages 2, 4, 5 */
export const OVERLAY_FIELDS: OverlayField[] = [
  // Page 2 — agreement date day (after "this ")
  {
    pageIndex: 1,
    name: "agreementDay",
    left: pdfXToLeftPercent(218),
    top: pdfYToTopPercent(676, 14),
    width: pdfWToWidthPercent(36),
    height: pdfHToHeightPercent(14),
    type: "readonly",
    placeholder: "Day",
    fontSize: 11,
  },
  // Page 2 — agreement month/year (after "of ")
  {
    pageIndex: 1,
    name: "agreementMonthYear",
    left: pdfXToLeftPercent(270),
    top: pdfYToTopPercent(676, 14),
    width: pdfWToWidthPercent(120),
    height: pdfHToHeightPercent(14),
    type: "readonly",
    placeholder: "Month Year",
    fontSize: 11,
  },
  // Page 2 — Service Recipient company (underscore line)
  {
    pageIndex: 1,
    name: "companyName",
    left: pdfXToLeftPercent(56.8),
    top: pdfYToTopPercent(662, 14),
    width: pdfWToWidthPercent(280),
    height: pdfHToHeightPercent(14),
    type: "text",
    placeholder: "Company Name",
    fontSize: 11,
  },
  // Page 2 — Pricing (admin-set, shown read-only to client)
  {
    pageIndex: 1,
    name: "pricingText",
    left: pdfXToLeftPercent(56.8),
    top: pdfYToTopPercent(460, 14),
    width: pdfWToWidthPercent(400),
    height: pdfHToHeightPercent(14),
    type: "readonly",
    placeholder: "Pricing",
    fontSize: 11,
  },

  // Page 4 — left column signature block (labels sit under writing lines)
  {
    pageIndex: 3,
    name: "companyName",
    left: pdfXToLeftPercent(56.8),
    top: pdfYToTopPercent(558, 16),
    width: pdfWToWidthPercent(240),
    height: pdfHToHeightPercent(16),
    type: "text",
    placeholder: "Print Company Name",
    fontSize: 11,
  },
  {
    pageIndex: 3,
    name: "signature",
    left: pdfXToLeftPercent(56.8),
    top: pdfYToTopPercent(520, 28),
    width: pdfWToWidthPercent(240),
    height: pdfHToHeightPercent(28),
    type: "signature",
    placeholder: "Signature",
  },
  {
    pageIndex: 3,
    name: "representativeName",
    left: pdfXToLeftPercent(56.8),
    top: pdfYToTopPercent(462, 16),
    width: pdfWToWidthPercent(240),
    height: pdfHToHeightPercent(16),
    type: "text",
    placeholder: "Representative Name",
    fontSize: 11,
  },
  {
    pageIndex: 3,
    name: "representativeTitle",
    left: pdfXToLeftPercent(56.8),
    top: pdfYToTopPercent(414, 16),
    width: pdfWToWidthPercent(240),
    height: pdfHToHeightPercent(16),
    type: "text",
    placeholder: "Title",
    fontSize: 11,
  },
  {
    pageIndex: 3,
    name: "signatureDate",
    left: pdfXToLeftPercent(56.8),
    top: pdfYToTopPercent(366, 16),
    width: pdfWToWidthPercent(240),
    height: pdfHToHeightPercent(16),
    type: "readonly",
    placeholder: "Date (auto)",
    fontSize: 11,
  },

  // Page 4 — right column AZ Expedite (Kevin Richard)
  {
    pageIndex: 3,
    name: "azCompanyName",
    left: pdfXToLeftPercent(332.8),
    top: pdfYToTopPercent(558, 16),
    width: pdfWToWidthPercent(230),
    height: pdfHToHeightPercent(16),
    type: "readonly",
    placeholder: "AZ Expedite LLC",
    fontSize: 11,
  },
  {
    pageIndex: 3,
    name: "azSignature",
    left: pdfXToLeftPercent(332.8),
    top: pdfYToTopPercent(520, 28),
    width: pdfWToWidthPercent(230),
    height: pdfHToHeightPercent(28),
    type: "signature",
    placeholder: "Kevin Richard",
  },
  {
    pageIndex: 3,
    name: "azRepresentativeName",
    left: pdfXToLeftPercent(332.8),
    top: pdfYToTopPercent(462, 16),
    width: pdfWToWidthPercent(230),
    height: pdfHToHeightPercent(16),
    type: "readonly",
    placeholder: "Kevin Richard",
    fontSize: 11,
  },
  {
    pageIndex: 3,
    name: "azRepresentativeTitle",
    left: pdfXToLeftPercent(332.8),
    top: pdfYToTopPercent(414, 16),
    width: pdfWToWidthPercent(230),
    height: pdfHToHeightPercent(16),
    type: "readonly",
    placeholder: "Business Development Executive",
    fontSize: 10,
  },
  {
    pageIndex: 3,
    name: "azSentDate",
    left: pdfXToLeftPercent(332.8),
    top: pdfYToTopPercent(366, 16),
    width: pdfWToWidthPercent(230),
    height: pdfHToHeightPercent(16),
    type: "readonly",
    placeholder: "Send date",
    fontSize: 11,
  },

  // Page 5 — POA intro blanks
  {
    pageIndex: 4,
    name: "companyName",
    left: pdfXToLeftPercent(138),
    top: pdfYToTopPercent(702, 14),
    width: pdfWToWidthPercent(175),
    height: pdfHToHeightPercent(14),
    type: "text",
    placeholder: "Company Name",
    fontSize: 10,
  },
  {
    pageIndex: 4,
    name: "mcNumber",
    left: pdfXToLeftPercent(430),
    top: pdfYToTopPercent(702, 14),
    width: pdfWToWidthPercent(95),
    height: pdfHToHeightPercent(14),
    type: "text",
    placeholder: "MC / DOT #",
    fontSize: 10,
  },
  // Page 5 — signature block (writing above labels)
  {
    pageIndex: 4,
    name: "companyName",
    left: pdfXToLeftPercent(56.8),
    top: pdfYToTopPercent(526, 16),
    width: pdfWToWidthPercent(240),
    height: pdfHToHeightPercent(16),
    type: "text",
    placeholder: "Company Name",
    fontSize: 11,
  },
  {
    pageIndex: 4,
    name: "signature",
    left: pdfXToLeftPercent(56.8),
    top: pdfYToTopPercent(490, 26),
    width: pdfWToWidthPercent(230),
    height: pdfHToHeightPercent(26),
    type: "signature",
    placeholder: "Signature",
  },
  {
    pageIndex: 4,
    name: "representativeName",
    left: pdfXToLeftPercent(322.8),
    top: pdfYToTopPercent(490, 26),
    width: pdfWToWidthPercent(220),
    height: pdfHToHeightPercent(26),
    type: "text",
    placeholder: "Printed Name",
    fontSize: 11,
  },
  {
    pageIndex: 4,
    name: "representativeTitle",
    left: pdfXToLeftPercent(56.8),
    top: pdfYToTopPercent(438, 16),
    width: pdfWToWidthPercent(230),
    height: pdfHToHeightPercent(16),
    type: "text",
    placeholder: "Title",
    fontSize: 11,
  },
  {
    pageIndex: 4,
    name: "signatureDate",
    left: pdfXToLeftPercent(322.8),
    top: pdfYToTopPercent(438, 16),
    width: pdfWToWidthPercent(220),
    height: pdfHToHeightPercent(16),
    type: "readonly",
    placeholder: "Date (auto)",
    fontSize: 11,
  },
];

/** Stamp positions for finalized PDF (pdf-lib, bottom-left origin) */
export const STAMP_FIELDS = {
  // Page 2 (index 1)
  agreementDay: { pageIndex: 1, x: 222, y: 672, size: 10 } as PdfPointField,
  agreementMonthYear: { pageIndex: 1, x: 275, y: 672, size: 10, maxWidth: 130 } as PdfPointField,
  companyPage2: { pageIndex: 1, x: 60, y: 658, size: 10, maxWidth: 320 } as PdfPointField,
  pricing: { pageIndex: 1, x: 60, y: 456, size: 10, maxWidth: 420 } as PdfPointField,

  // Page 4 left column (index 3) — above labels
  companyPage4: { pageIndex: 3, x: 60, y: 550, size: 11, maxWidth: 240 } as PdfPointField,
  signaturePage4: { pageIndex: 3, x: 60, y: 495, size: 11 } as PdfPointField,
  namePage4: { pageIndex: 3, x: 60, y: 454, size: 11, maxWidth: 240 } as PdfPointField,
  titlePage4: { pageIndex: 3, x: 60, y: 406, size: 11, maxWidth: 240 } as PdfPointField,
  datePage4: { pageIndex: 3, x: 60, y: 358, size: 11, maxWidth: 240 } as PdfPointField,

  // Page 4 right column — AZ Expedite / Kevin Richard (Business Development Executive)
  azCompanyPage4: { pageIndex: 3, x: 336, y: 550, size: 11, maxWidth: 220 } as PdfPointField,
  azSignaturePage4: { pageIndex: 3, x: 336, y: 495, size: 11 } as PdfPointField,
  azNamePage4: { pageIndex: 3, x: 336, y: 454, size: 11, maxWidth: 220 } as PdfPointField,
  azTitlePage4: { pageIndex: 3, x: 336, y: 406, size: 11, maxWidth: 220 } as PdfPointField,
  azDatePage4: { pageIndex: 3, x: 336, y: 358, size: 11, maxWidth: 220 } as PdfPointField,

  // Page 5 (index 4)
  companyPoaIntro: { pageIndex: 4, x: 142, y: 698, size: 10, maxWidth: 170 } as PdfPointField,
  mcPoaIntro: { pageIndex: 4, x: 435, y: 698, size: 10, maxWidth: 95 } as PdfPointField,
  companyPage5: { pageIndex: 4, x: 60, y: 518, size: 11, maxWidth: 240 } as PdfPointField,
  signaturePage5: { pageIndex: 4, x: 60, y: 468, size: 11 } as PdfPointField,
  namePage5: { pageIndex: 4, x: 326, y: 472, size: 11, maxWidth: 210 } as PdfPointField,
  titlePage5: { pageIndex: 4, x: 60, y: 430, size: 11, maxWidth: 230 } as PdfPointField,
  datePage5: { pageIndex: 4, x: 326, y: 430, size: 11, maxWidth: 210 } as PdfPointField,
  smsCheck: { pageIndex: 4, x: 58, y: 372, size: 12 } as PdfPointField,
};
