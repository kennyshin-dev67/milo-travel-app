export type IdentitySession = { url: string; providerReference: string };

/** Provider boundary. A session is only available after real credentials are supplied. */
export interface IdentityProvider {
  createSession(userId: string, returnUrl: string): Promise<IdentitySession>;
}

export class IdentityProviderUnavailableError extends Error {
  constructor() { super("Identity verification is unavailable until a provider is configured."); }
}

export function getIdentityProvider(): IdentityProvider | null {
  // Do not provide a local success-shaped stub: only a real provider may verify a person.
  if (!process.env.IDENTITY_PROVIDER || !process.env.IDENTITY_API_KEY || !process.env.IDENTITY_WEBHOOK_SECRET) return null;
  // Provider adapter is intentionally not enabled until provider-specific webhook validation is implemented.
  return null;
}
