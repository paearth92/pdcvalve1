export async function submitInquiry(payload: object, submissionId: string, website: string, verificationToken: string, attachments: File[] = []) {
  const form = new FormData();
  form.set('payload', JSON.stringify(payload));
  form.set('submissionId', submissionId);
  form.set('website', website);
  form.set('verificationToken', verificationToken);
  for (const file of attachments) form.append('attachments', file);
  const response = await fetch('/api/inquiries', { method: 'POST', body: form, signal: AbortSignal.timeout(20000) });
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.ok !== true || typeof result.reference !== 'string' || typeof result.receiptSent !== 'boolean') {
    throw new Error(result?.error ?? 'The request could not be sent. Please try again or email PDC Sales.');
  }
  return { reference: result.reference as string, receiptSent: result.receiptSent as boolean };
}
