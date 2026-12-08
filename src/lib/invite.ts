import "server-only";
import { timingSafeEqual } from "node:crypto";

/** True when `code` matches CLINICIAN_INVITE_CODE. Always false if the variable is unset. */
export function validInvite(code: string) {
  const expected = process.env.CLINICIAN_INVITE_CODE;
  if (!expected || !code) return false;
  const a = Buffer.from(code);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
