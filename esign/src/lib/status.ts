import type { Agreement } from "@prisma/client";

export type AgreementStatus = "PENDING" | "SIGNED" | "EXPIRED";

export function resolveStatus(agreement: Pick<Agreement, "status" | "expiresAt" | "signedAt">): AgreementStatus {
  if (agreement.status === "SIGNED" || agreement.signedAt) return "SIGNED";
  if (agreement.expiresAt && agreement.expiresAt.getTime() < Date.now()) return "EXPIRED";
  return "PENDING";
}

export function canSign(agreement: Pick<Agreement, "status" | "expiresAt" | "signedAt">): boolean {
  return resolveStatus(agreement) === "PENDING";
}
