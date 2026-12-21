import { createHash } from 'node:crypto';
import { z } from 'zod';
import { siteConfig } from '@/data/site';
import { contactInquiryTypes } from '@/data/contact';
import { ACCEPTED_EXTENSIONS, MAX_FILES, MAX_ATTACHMENT_BYTES } from '@/types/rfq';
import { verifyInquiry } from '@/lib/inquiry-verification';
import { inquiryFields, renderInquiryEmail } from '@/lib/website-inquiry-email';

const field = z.string().trim().max(500);
const required = field.min(1);
const email = z.string().trim().max(254).email();
const contact = z.object({
  type: z.literal('contact'), firstName: required, lastName: required,
  company: field, email, phone: field, inquiryType: z.enum(contactInquiryTypes.map(({ value }) => value)),
  message: z.string().trim().min(1).max(5000),
});
const quote = z.object({
  type: z.literal('quote'), series: field.optional(),
  project: z.object({
    companyName: required, contactName: required, email, phone: required,
    country: field, industry: field,
  }),
  requirements: z.object({
    applicationType: required, productFamily: required, application: required,
    existingProductIdentification: field, product: field, manufacturerModel: field,
    quantity: field, operatingMedia: field, valveActuationRequirement: field,
    shaftConfiguration: field, shaftConfigurationNotes: field, existingActuatorDetails: field,
    maxOperatingTemperature: field, maxLinePressure: field, maxDifferentialPressure: field,
    connectionBodyStyle: field, seatPreference: field, shaftRequirement: field,
    projectNotes: z.string().trim().max(5000),
  }),
});

async function deliver(apiKey: string, submissionId: string, audience: 'sales' | 'customer', email: object) {
  const body = JSON.stringify(email);
  const fingerprint = createHash('sha256').update(body).digest('hex');
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `pdc-inquiry/${submissionId}/${audience}/${fingerprint}`,
    },
    body,
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  if (!response?.ok) console.warn('Resend did not accept a PDC inquiry message', audience, response?.status ?? 'network error');
  return response?.ok === true;
}

const failure = (error: string, status: number) => Response.json({ error }, { status });
const unavailable = () => failure(`Delivery is temporarily unavailable. Please email ${siteConfig.email}.`, 503);

export async function POST(request: Request) {
  if (request.headers.get('sec-fetch-site') === 'cross-site') return failure('Invalid request origin.', 403);
  const size = Number(request.headers.get('content-length'));
  if (size > MAX_ATTACHMENT_BYTES + 64 * 1024) return failure('Attachments must total 4 MB or less.', 413);

  const form = await request.formData().catch(() => null);
  if (!form || form.get('website')) return failure('Invalid form submission.', 400);
  const submissionId = z.uuid().safeParse(form.get('submissionId'));
  if (!submissionId.success) return failure('Invalid form submission.', 400);

  let payload: unknown;
  try {
    payload = JSON.parse(String(form.get('payload')));
  } catch {
    return failure('Invalid form submission.', 400);
  }
  const parsed = z.discriminatedUnion('type', [contact, quote]).safeParse(payload);
  if (!parsed.success) return failure('Check the required fields and shorten long entries before retrying.', 400);
  const inquiry = parsed.data;
  const files = form.getAll('attachments');
  if (files.length > MAX_FILES || (inquiry.type === 'contact' && files.length)) {
    return failure('Invalid attachments.', 400);
  }
  const verification = await verifyInquiry(form.get('verificationToken'), {
    secret: process.env.PDC_TURNSTILE_SECRET_KEY,
    hostnames: (process.env.PDC_TURNSTILE_HOSTNAMES ?? 'pdcvalve.com,www.pdcvalve.com')
      .split(',').map((host) => host.trim()).filter(Boolean),
  });
  if (verification === 'unavailable') return unavailable();
  if (verification !== 'verified') return failure('Please complete the security check and try again.', 422);
  const attachments: { filename: string; content: string }[] = [];
  let total = 0;
  for (const file of files) {
    if (typeof file === 'string' || !file.size || file.name.length > 180 || /[\x00-\x1f\x7f/\\]/.test(file.name) ||
        !ACCEPTED_EXTENSIONS.split(',').includes(`.${file.name.split('.').pop()?.toLowerCase()}`)) {
      return failure('Invalid attachment type or filename.', 400);
    }
    total += file.size;
    if (total > MAX_ATTACHMENT_BYTES) return failure('Attachments must total 4 MB or less.', 413);
    attachments.push({ filename: file.name, content: Buffer.from(await file.arrayBuffer()).toString('base64') });
  }

  const reference = `PDC-${submissionId.data.slice(0, 8).toUpperCase()}`;
  // QA verifies the real browser challenge and attachment handling without sending mail.
  if (process.env.VERCEL_ENV === 'preview' && process.env.PDC_INQUIRY_PREVIEW_DRY_RUN === '1') {
    return Response.json({ ok: true, reference: `QA-${reference}`, receiptSent: false });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.PDC_INQUIRY_FROM_EMAIL;
  if (!apiKey || !from) return unavailable();
  // Preview builds must never email Sales or independently supplied addresses.
  const preview = process.env.VERCEL_ENV === 'preview';
  const previewRecipient = preview
    ? z.email().safeParse(process.env.PDC_INQUIRY_PREVIEW_EMAIL).data
    : undefined;
  if (preview && !previewRecipient) return unavailable();

  const customer = inquiry.type === 'quote' ? inquiry.project.email : inquiry.email;
  const sections = inquiry.type === 'quote'
    ? [
        { title: 'Project information', fields: inquiryFields(inquiry.project) },
        { title: 'Project requirements', fields: inquiryFields({ ...inquiry.requirements, series: inquiry.series }) },
      ]
    : [
        { title: 'Contact information', fields: inquiryFields({ firstName: inquiry.firstName, lastName: inquiry.lastName,
          company: inquiry.company, email: inquiry.email, phone: inquiry.phone }) },
        { title: 'Inquiry', fields: inquiryFields({
          inquiryType: contactInquiryTypes.find(({ value }) => value === inquiry.inquiryType)?.label,
          message: inquiry.message,
        }) },
      ];
  if (attachments.length) {
    sections.push({ title: 'Files provided', fields: attachments.map(({ filename }, index) => [`File ${index + 1}`, filename] as const) });
  }
  const accepted = await deliver(apiKey, submissionId.data, 'sales', {
    from,
    to: [previewRecipient ?? siteConfig.email],
    reply_to: previewRecipient ?? customer,
    ...renderInquiryEmail({ kind: inquiry.type, audience: 'sales', reference, sections }),
    ...(attachments.length ? { attachments } : {}),
  });
  if (!accepted) return unavailable();
  const receiptSent = await deliver(apiKey, submissionId.data, 'customer', {
    from,
    to: [previewRecipient ?? customer],
    reply_to: previewRecipient ?? siteConfig.email,
    ...renderInquiryEmail({ kind: inquiry.type, audience: 'customer', reference, sections }),
  });
  return Response.json({ ok: true, reference, receiptSent });
}
