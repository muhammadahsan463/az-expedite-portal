import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { writeAudit } from "@/lib/audit";
import { getClientMeta } from "@/lib/request";
import { readSignedPdfBytes } from "@/lib/storage";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const agreement = await prisma.agreement.findUnique({ where: { id } });
  if (!agreement?.signedPdfPath) {
    return NextResponse.json({ error: "Signed PDF not available" }, { status: 404 });
  }

  const bytes = await readSignedPdfBytes(agreement.signedPdfPath);
  const meta = await getClientMeta();
  await writeAudit(agreement.id, "downloaded", {
    detail: `Admin download by ${admin.email}`,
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
