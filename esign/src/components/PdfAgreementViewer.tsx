"use client";

import { OVERLAY_FIELDS } from "@/lib/field-map";
import { AZ_EXPEDITE } from "@/lib/az-expedite";

const PAGE_COUNT = 5;
const PAGE_IMAGES = Array.from(
  { length: PAGE_COUNT },
  (_, i) => `/templates/pages/page-${i + 1}.jpg`
);

const KEVIN_SIGNATURE_URL = "/templates/kevin-richard-signature.png";

type FormState = {
  companyName: string;
  representativeName: string;
  representativeTitle: string;
  mcNumber: string;
  pricingText: string;
  signatureDataUrl: string | null;
  signatureDateLabel: string;
  agreementDay?: string;
  agreementMonthYear?: string;
  /** Date the agreement was sent (create date) */
  azSentDateLabel?: string;
};

type Props = {
  pdfUrl: string;
  form: FormState;
  onChange: (patch: Partial<FormState>) => void;
  readOnly?: boolean;
};

export function PdfAgreementViewer({ form, onChange, readOnly }: Props) {
  function fieldValue(name: string): string {
    if (name === "companyName") return form.companyName;
    if (name === "representativeName") return form.representativeName;
    if (name === "representativeTitle") return form.representativeTitle;
    if (name === "mcNumber") return form.mcNumber;
    if (name === "pricingText") return form.pricingText;
    if (name === "signatureDate" || name === "agreementDay" || name === "agreementMonthYear") {
      return form.signatureDateLabel;
    }
    if (name === "azCompanyName") return AZ_EXPEDITE.companyName;
    if (name === "azRepresentativeName") return AZ_EXPEDITE.representativeName;
    if (name === "azRepresentativeTitle") return AZ_EXPEDITE.representativeTitle;
    if (name === "azSentDate") return form.azSentDateLabel || "";
    return "";
  }

  function setField(name: string, value: string) {
    if (name === "companyName") onChange({ companyName: value });
    if (name === "representativeName") onChange({ representativeName: value });
    if (name === "representativeTitle") onChange({ representativeTitle: value });
    if (name === "mcNumber") onChange({ mcNumber: value });
  }

  return (
    <div className="pdf-pages">
      {PAGE_IMAGES.map((src, pageIndex) => {
        const fields = OVERLAY_FIELDS.filter((f) => f.pageIndex === pageIndex);
        return (
          <div className="pdf-page" key={pageIndex}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={`Agreement page ${pageIndex + 1}`}
              className="pdf-page-img"
              loading={pageIndex === 0 ? "eager" : "lazy"}
            />
            {fields.map((field, idx) => {
              const style = {
                left: `${field.left}%`,
                top: `${field.top}%`,
                width: `${field.width}%`,
                height: `${field.height}%`,
                fontSize: field.fontSize ? `${field.fontSize}px` : undefined,
              } as React.CSSProperties;

              if (field.name === "azSignature") {
                return (
                  <div key={`${pageIndex}-${idx}`} className="overlay-sig" style={style}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={KEVIN_SIGNATURE_URL} alt="Kevin Richard signature" />
                  </div>
                );
              }

              if (field.type === "signature") {
                return (
                  <div key={`${pageIndex}-${idx}`} className="overlay-sig" style={style}>
                    {form.signatureDataUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={form.signatureDataUrl} alt="Signature" />
                    ) : (
                      <span>{field.placeholder}</span>
                    )}
                  </div>
                );
              }

              if (field.type === "readonly" || readOnly) {
                const display =
                  field.name === "agreementDay"
                    ? form.agreementDay || ""
                    : field.name === "agreementMonthYear"
                      ? form.agreementMonthYear || ""
                      : field.name === "signatureDate"
                        ? form.signatureDateLabel
                        : fieldValue(field.name);
                return (
                  <div key={`${pageIndex}-${idx}`} className="overlay-ro" style={style}>
                    {display || <span className="ph">{field.placeholder}</span>}
                  </div>
                );
              }

              return (
                <input
                  key={`${pageIndex}-${idx}`}
                  className="overlay-input"
                  style={style}
                  value={fieldValue(field.name)}
                  placeholder={field.placeholder}
                  disabled={readOnly}
                  onChange={(e) => setField(field.name, e.target.value)}
                />
              );
            })}
            <div className="page-badge">
              Page {pageIndex + 1} of {PAGE_COUNT}
            </div>
          </div>
        );
      })}
    </div>
  );
}
