import { NextResponse } from "next/server";
import { requireAdmin, ensureAdminSeeded } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createSigningToken } from "@/lib/tokens";
import { writeAudit } from "@/lib/audit";
import { resolveStatus } from "@/lib/status";

export async function GET() {
  await ensureAdminSeeded();
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await prisma.agreement.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      token: true,
      status: true,
      companyName: true,
      representativeName: true,
      mcNumber: true,
      pricingText: true,
      expiresAt: true,
      signedAt: true,
      createdAt: true,
      signedPdfPath: true,
    },
  });

  const agreements = rows.map((a) => ({
    ...a,
    status: resolveStatus(a),
    signingUrl: `/sign/${a.token}`,
  }));

  return NextResponse.json({ agreements });
}

export async function POST(req: Request) {
  await ensureAdminSeeded();
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const companyName = body.companyName ? String(body.companyName).trim() : null;
  const mcNumber = body.mcNumber ? String(body.mcNumber).trim() : null;
  const pricingText = body.pricingText ? String(body.pricingText).trim() : null;
  const expiresInDays = body.expiresInDays != null ? Number(body.expiresInDays) : 30;

  const token = createSigningToken();
  const expiresAt =
    Number.isFinite(expiresInDays) && expiresInDays > 0
      ? new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000)
      : null;

  const agreement = await prisma.agreement.create({
    data: {
      token,
      status: "PENDING",
      companyName,
      mcNumber,
      pricingText,
      expiresAt,
    },
  });

  await writeAudit(agreement.id, "created", {
    detail: `Created by ${admin.email}`,
  });

  return NextResponse.json({
    agreement: {
      id: agreement.id,
      token: agreement.token,
      status: "PENDING",
      companyName: agreement.companyName,
      mcNumber: agreement.mcNumber,
      pricingText: agreement.pricingText,
      expiresAt: agreement.expiresAt,
      signingUrl: `/sign/${agreement.token}`,
      createdAt: agreement.createdAt,
    },
  });
}
