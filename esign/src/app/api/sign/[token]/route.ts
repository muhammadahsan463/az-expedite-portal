import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveStatus, canSign } from "@/lib/status";
import { writeAudit } from "@/lib/audit";
import { getClientMeta } from "@/lib/request";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  if (!token || token.length < 32) {
    return NextResponse.json({ error: "Invalid link" }, { status: 404 });
  }

  const agreement = await prisma.agreement.findUnique({ where: { token } });
  if (!agreement) {
    return NextResponse.json({ error: "Agreement not found" }, { status: 404 });
  }

  const status = resolveStatus(agreement);
  if (status === "EXPIRED" && agreement.status !== "EXPIRED") {
    await prisma.agreement.update({
      where: { id: agreement.id },
      data: { status: "EXPIRED" },
    });
  }

  const meta = await getClientMeta();
  await writeAudit(agreement.id, "opened", {
    detail: `Status ${status}`,
    ...meta,
  });

  return NextResponse.json({
    agreement: {
      id: agreement.id,
      status,
      canSign: canSign(agreement),
      companyName: agreement.companyName || "",
      mcNumber: agreement.mcNumber || "",
      pricingText: agreement.pricingText || "",
      representativeName: agreement.representativeName || "",
      representativeTitle: agreement.representativeTitle || "",
      signedAt: agreement.signedAt,
      createdAt: agreement.createdAt,
      expiresAt: agreement.expiresAt,
      templateUrl: "/templates/agreement.pdf",
    },
  });
}
