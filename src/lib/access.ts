import type { IdentityStatus } from "@/generated/prisma/enums";

export function canUseProtectedMatching(status: IdentityStatus | undefined) {
  return status === "VERIFIED" || (process.env.NODE_ENV !== "production" && status === "TEST_VERIFIED");
}

export function isLocalTestVerificationEnabled() {
  return process.env.NODE_ENV !== "production" && process.env.IDENTITY_PROVIDER === "local-test";
}
