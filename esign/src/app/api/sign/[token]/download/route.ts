import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { writeAudit } from "@/lib/audit";
import { getClientMeta } from "@/lib/request";
import { readSignedPdfBytes } from "@/lib/storage";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const agreement = await prisma.agreement.findUnique({ where: { token } });
  if (!agreement?.signedPdfPath || agreement.status !== "SIGNED") {
    return NextResponse.json({ error: "Signed PDF not available" }, { status: 404 });
  }

  const bytes = await readSignedPdfBytes(agreement.signedPdfPath);
  const meta = await getClientMeta();
  await writeAudit(agreement.id, "downloaded", {
    detail: "Client download",
    ...meta,
  });

  const filename = `AZ-Expedite-Agreement-${(agreement.companyName || "signed").replace(/[^\w.-]+/g, "_")}.pdf`;
  return new NextResponse(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
