export const INQUIRY_ACTION = 'pdc_inquiry';

type Verification = 'verified' | 'invalid' | 'unavailable';

export async function verifyInquiry(
  token: FormDataEntryValue | null,
  { secret, hostnames }: { secret?: string; hostnames: string[] },
  request: typeof fetch = fetch,
): Promise<Verification> {
  if (!secret || !hostnames.length) return 'unavailable';
  if (typeof token !== 'string' || !token.trim() || token.length > 2048) return 'invalid';

  try {
    const response = await request('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret, response: token }),
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return 'unavailable';
    const result = await response.json();
    if (result?.['error-codes']?.some?.((code: string) =>
      ['internal-error', 'missing-input-secret', 'invalid-input-secret'].includes(code)
    )) return 'unavailable';
    return result?.success === true && result.action === INQUIRY_ACTION &&
      hostnames.includes(result.hostname) ? 'verified' : 'invalid';
  } catch {
    return 'unavailable';
  }
}
