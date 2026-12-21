/**
 * Native API boundary. The current Next.js application authenticates with
 * browser cookies/NextAuth server actions, so a native app must not pretend
 * to share that session. Add a mobile token exchange before enabling writes.
 */
const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
export const mobileApiConfigured = Boolean(baseUrl);
export async function mobileApi<T>(path: string, token?: string): Promise<T> {
  if (!baseUrl) throw new Error("The mobile API is not configured yet.");
  const response = await fetch(`${baseUrl.replace(/\/$/, "")}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) throw new Error(`The server returned ${response.status}.`);
  return response.json() as Promise<T>;
}
