"use client";

import { useEffect, useMemo, useState } from "react";
import { PdfAgreementViewer } from "@/components/PdfAgreementViewer";
import { SignaturePad } from "@/components/SignaturePad";

type AgreementPayload = {
  id: string;
  status: string;
  canSign: boolean;
  companyName: string;
  mcNumber: string;
  pricingText: string;
  representativeName: string;
  representativeTitle: string;
  signedAt: string | null;
  createdAt: string;
  expiresAt: string | null;
  templateUrl: string;
};

export function SignClient({ token }: { token: string }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [agreement, setAgreement] = useState<AgreementPayload | null>(null);
  const [companyName, setCompanyName] = useState("");
  const [representativeName, setRepresentativeName] = useState("");
  const [representativeTitle, setRepresentativeTitle] = useState("");
  const [mcNumber, setMcNumber] = useState("");
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [smsConsent, setSmsConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  const nowLabel = useMemo(() => {
    const d = new Date();
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }, []);

  const sentDate = useMemo(() => {
    if (!agreement?.createdAt) return new Date();
    return new Date(agreement.createdAt);
  }, [agreement?.createdAt]);

  const dayLabel = useMemo(() => String(sentDate.getDate()), [sentDate]);
  const monthYearLabel = useMemo(
    () =>
      sentDate.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      }),
    [sentDate]
  );
  const azSentDateLabel = useMemo(
    () =>
      sentDate.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
    [sentDate]
  );

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/sign/${token}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Unable to load agreement");
        setAgreement(data.agreement);
        setCompanyName(data.agreement.companyName || "");
        setMcNumber(data.agreement.mcNumber || "");
        setRepresentativeName(data.agreement.representativeName || "");
        setRepresentativeTitle(data.agreement.representativeTitle || "");
        if (data.agreement.status === "SIGNED") {
          setDone(true);
          setDownloadUrl(`/api/sign/${token}/download`);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [token]);

  const canSubmit =
    !!agreement?.canSign &&
    companyName.trim() &&
    representativeName.trim() &&
    mcNumber.trim() &&
    !!signatureDataUrl &&
    termsAccepted &&
    smsConsent &&
    !submitting;

  async function submit() {
    if (!canSubmit) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/sign/${token}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: companyName.trim(),
          representativeName: representativeName.trim(),
          representativeTitle: representativeTitle.trim(),
          mcNumber: mcNumber.trim(),
          signatureDataUrl,
          termsAccepted,
          smsConsent,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Submit failed");
      setDone(true);
      setDownloadUrl(data.downloadUrl);
      setAgreement((a) => (a ? { ...a, canSign: false, status: "SIGNED" } : a));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Submit failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="sign-shell">
        <div className="sign-card">Loading your agreement…</div>
      </div>
    );
  }

  if (error && !agreement) {
    return (
      <div className="sign-shell">
        <div className="sign-card error-card">
          <h1>Link unavailable</h1>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!agreement) return null;

  if (agreement.status === "EXPIRED") {
    return (
      <div className="sign-shell">
        <div className="sign-card error-card">
          <h1>Agreement expired</h1>
          <p>This signing link is no longer valid. Please contact AZ Expedite LLC for a new link.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="sign-shell">
      <header className="sign-header">
        <div>
          <p className="eyebrow">AZ Expedite LLC</p>
          <h1>Non-Binding Service Agreement</h1>
          <p className="lede">
            Review the full agreement, complete the required fields, sign electronically, and submit.
          </p>
        </div>
        <div className={`status-pill ${agreement.status.toLowerCase()}`}>{agreement.status}</div>
      </header>

      {done ? (
        <div className="sign-card success-card">
          <h2>Agreement signed</h2>
          <p>
            Thank you. Your signed agreement has been locked and saved. A finalized PDF is ready to
            download.
          </p>
          {downloadUrl && (
            <a className="btn primary" href={downloadUrl}>
              Download signed PDF
            </a>
          )}
        </div>
      ) : (
        <div className="sign-layout">
          <section className="sign-doc">
            <PdfAgreementViewer
              pdfUrl={agreement.templateUrl}
              form={{
                companyName,
                representativeName,
                representativeTitle,
                mcNumber,
                pricingText: agreement.pricingText,
                signatureDataUrl,
                signatureDateLabel: nowLabel,
                agreementDay: dayLabel,
                agreementMonthYear: monthYearLabel,
                azSentDateLabel,
              }}
              onChange={(patch) => {
                if (patch.companyName != null) setCompanyName(patch.companyName);
                if (patch.representativeName != null) setRepresentativeName(patch.representativeName);
                if (patch.representativeTitle != null)
                  setRepresentativeTitle(patch.representativeTitle);
                if (patch.mcNumber != null) setMcNumber(patch.mcNumber);
              }}
            />
          </section>

          <aside className="sign-panel">
            <h2>Required information</h2>
            {agreement.pricingText ? (
              <div className="pricing-callout">
                <span>Section 2 — Pricing</span>
                <strong>{agreement.pricingText}</strong>
              </div>
            ) : null}
            <label>
              <span>Company Name</span>
              <input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Legal company / carrier name"
                required
              />
            </label>
            <label>
              <span>Authorized Representative Full Name</span>
              <input
                value={representativeName}
                onChange={(e) => setRepresentativeName(e.target.value)}
                placeholder="Full legal name"
                required
              />
            </label>
            <label>
              <span>Title (optional)</span>
              <input
                value={representativeTitle}
                onChange={(e) => setRepresentativeTitle(e.target.value)}
                placeholder="Owner, Dispatcher, etc."
              />
            </label>
            <label>
              <span>MC Number (Motor Carrier Number)</span>
              <input
                value={mcNumber}
                onChange={(e) => setMcNumber(e.target.value)}
                placeholder="MC or DOT number"
                required
              />
            </label>

            <div className="field-block">
              <span>Electronic Signature</span>
              <SignaturePad value={signatureDataUrl} onChange={setSignatureDataUrl} />
            </div>

            <label className="check">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
              />
              <span>
                I have read and agree to the terms and conditions of this Non-Binding Service
                Agreement and Limited Power of Attorney.
              </span>
            </label>

            <label className="check">
              <input
                type="checkbox"
                checked={smsConsent}
                onChange={(e) => setSmsConsent(e.target.checked)}
              />
              <span>I allow AZ Expedite LLC to send me text messages.</span>
            </label>

            <p className="meta">
              Signature date will be captured automatically: <strong>{nowLabel}</strong>
            </p>

            {error && <p className="form-error">{error}</p>}

            <button
              type="button"
              className="btn primary wide"
              disabled={!canSubmit}
              onClick={submit}
            >
              {submitting ? "Submitting…" : "Sign & Submit Agreement"}
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
