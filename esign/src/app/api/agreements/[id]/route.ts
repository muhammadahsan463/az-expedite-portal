import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { resolveStatus } from "@/lib/status";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const agreement = await prisma.agreement.findUnique({
    where: { id },
    include: {
      auditEvents: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!agreement) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({
    agreement: {
      ...agreement,
      status: resolveStatus(agreement),
      signingUrl: `/sign/${agreement.token}`,
      signatureDataUrl: undefined, // never expose raw signature blob in admin JSON listing detail unnecessarily large
      hasSignature: Boolean(agreement.signatureDataUrl),
    },
  });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  await prisma.agreement.delete({ where: { id } }).catch(() => null);
  return NextResponse.json({ ok: true });
}
