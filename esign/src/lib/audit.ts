import { prisma } from "./prisma";

export async function writeAudit(
  agreementId: string,
  action: string,
  opts?: { detail?: string; ip?: string | null; userAgent?: string | null }
) {
  return prisma.auditEvent.create({
    data: {
      agreementId,
      action,
      detail: opts?.detail ?? null,
      ip: opts?.ip ?? null,
      userAgent: opts?.userAgent ?? null,
    },
  });
}
