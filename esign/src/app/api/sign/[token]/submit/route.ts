import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canSign } from "@/lib/status";
import { writeAudit } from "@/lib/audit";
import { getClientMeta } from "@/lib/request";
import { saveSignedPdf, stampAgreementPdf } from "@/lib/pdf/stamp";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const agreement = await prisma.agreement.findUnique({ where: { token } });
  if (!agreement) {
    return NextResponse.json({ error: "Agreement not found" }, { status: 404 });
  }
  if (!canSign(agreement)) {
    return NextResponse.json(
      { error: "This agreement can no longer be signed" },
      { status: 409 }
    );
  }

  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const companyName = String(body.companyName || "").trim();
  const representativeName = String(body.representativeName || "").trim();
  const representativeTitle = String(body.representativeTitle || "").trim();
  const mcNumber = String(body.mcNumber || "").trim();
  const signatureDataUrl = String(body.signatureDataUrl || "");
  const termsAccepted = Boolean(body.termsAccepted);
  const smsConsent = Boolean(body.smsConsent);

  if (!companyName || !representativeName || !mcNumber) {
    return NextResponse.json(
      { error: "Company name, representative name, and MC number are required" },
      { status: 400 }
    );
  }
  if (!termsAccepted) {
    return NextResponse.json({ error: "You must agree to the terms" }, { status: 400 });
  }
  if (!smsConsent) {
    return NextResponse.json(
      { error: "SMS consent is required on the Power of Attorney form" },
      { status: 400 }
    );
  }
  if (!signatureDataUrl.startsWith("data:image/")) {
    return NextResponse.json({ error: "Electronic signature is required" }, { status: 400 });
  }
  // Cap signature payload (~1.5MB)
  if (signatureDataUrl.length > 2_000_000) {
    return NextResponse.json({ error: "Signature image too large" }, { status: 400 });
  }

  const signedAt = new Date();
  const meta = await getClientMeta();

  let signedPdfPath: string;
  try {
    const pdfBytes = await stampAgreementPdf({
      companyName,
      representativeName,
      representativeTitle: representativeTitle || null,
      mcNumber,
      pricingText: agreement.pricingText,
      signatureDataUrl,
      signedAt,
      sentAt: agreement.createdAt,
      smsConsent,
    });
    signedPdfPath = await saveSignedPdf(agreement.id, pdfBytes);
  } catch (e) {
    console.error("PDF stamp failed", e);
    return NextResponse.json({ error: "Failed to generate signed PDF" }, { status: 500 });
  }

  const updated = await prisma.agreement.update({
    where: { id: agreement.id },
    data: {
      status: "SIGNED",
      companyName,
      representativeName,
      representativeTitle: representativeTitle || null,
      mcNumber,
      signatureDataUrl,
      termsAccepted: true,
      smsConsent: true,
      signedAt,
      signerIp: meta.ip,
      signerUserAgent: meta.userAgent,
      signedPdfPath,
    },
  });

  await writeAudit(agreement.id, "signed", {
    detail: `${companyName} / ${representativeName} / MC ${mcNumber}`,
    ...meta,
  });

  return NextResponse.json({
    ok: true,
    signedAt: updated.signedAt,
    downloadUrl: `/api/sign/${token}/download`,
  });
}
