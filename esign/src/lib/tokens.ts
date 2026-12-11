import { randomBytes } from "crypto";

export function createSigningToken(): string {
  return randomBytes(32).toString("hex");
}
