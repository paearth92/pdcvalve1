import { siteConfig } from '@/data/site';

type Field = readonly [string, string];
export type InquiryEmailSection = { title: string; fields: Field[] };

export function inquiryFields(fields: Record<string, string | undefined>): Field[] {
  return Object.entries(fields).flatMap(([key, value]) => {
    if (!value) return [];
    const words = key.replace(/([A-Z])/g, ' $1').toLowerCase();
    return [[`${words[0].toUpperCase()}${words.slice(1)}`, value] as const];
  });
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character] ?? character);
}

export function renderInquiryEmail({
  kind, audience, reference, sections,
}: {
  kind: 'contact' | 'quote';
  audience: 'sales' | 'customer';
  reference: string;
  sections: InquiryEmailSection[];
}) {
  const isCustomer = audience === 'customer';
  const request = kind === 'quote' ? 'quote request' : 'contact inquiry';
  const title = isCustomer ? `We received your ${request}` : `New ${request}`;
  const intro = isCustomer
    ? 'PDC Sales has received the information below. If you need to add anything, reply to this email and include your reference number.'
    : 'This submission came from PDCValve.com. Reply to this email to contact the person who submitted it.';
  const details = sections.map(({ title: sectionTitle, fields }) => `
    <tr><td style="padding:24px 28px 0">
      <h2 style="margin:0 0 10px;color:#173d2b;font-size:18px;line-height:24px">${escapeHtml(sectionTitle)}</h2>
      <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="border:1px solid #dfebe3;border-radius:10px;background:#f7faf8">
      ${fields.map(([label, value], index) => `<tr><td style="padding:11px 15px;${index ? 'border-top:1px solid #dfebe3;' : ''}">
        <div style="font-size:12px;line-height:17px;font-weight:bold;color:#486257">${escapeHtml(label)}</div>
        <div style="margin-top:3px;font-size:14px;line-height:21px;color:#162b21;overflow-wrap:anywhere;word-break:break-word">${escapeHtml(value).replace(/\r\n?|\n/g, '<br>')}</div>
      </td></tr>`).join('')}
      </table>
    </td></tr>`).join('');

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head>
  <body style="margin:0;padding:0;background:#eef3ef;color:#162b21;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:23px">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0">${title}. Reference ${escapeHtml(reference)}.</div>
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation"><tr><td align="center" style="padding:24px 12px">
      <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width:620px;background:#ffffff;border:1px solid #dce8df;border-radius:14px">
        <tr><td style="padding:12px 28px;background:#ffffff;border-radius:14px 14px 0 0">
          <a href="https://pdcvalve.com/" style="color:#173d2b;text-decoration:none"><img src="https://pdcvalve.com/images/pdc-logo.png" width="132" height="69" alt="PDC Valve &amp; Actuators" style="display:block;border:0;width:132px;height:69px"></a>
        </td></tr>
        <tr><td style="padding:22px 28px;background:#173d2b;color:#ffffff">
          <p style="margin:0 0 5px;color:#c2e7cc;font-size:12px;line-height:18px;font-weight:bold">Reference ${escapeHtml(reference)}</p>
          <h1 style="margin:0;font-size:27px;line-height:35px;color:#ffffff">${title}</h1>
        </td></tr>
        <tr><td style="padding:20px 28px 0"><p style="margin:0;color:#354e40">${intro}</p></td></tr>
        ${details}
        <tr><td style="padding:24px 28px"><table width="100%" cellpadding="0" cellspacing="0" role="presentation"><tr><td style="border-top:1px solid #dfebe3;padding-top:15px;color:#486257;font-size:12px;line-height:19px">
          <strong style="color:#173d2b">PDC Valve &amp; Actuators</strong><br>${escapeHtml(siteConfig.address)}<br>
          <a href="mailto:${siteConfig.email}" style="color:#22653c">${siteConfig.email}</a> &nbsp;·&nbsp; <a href="tel:+17246953440" style="color:#22653c">${siteConfig.phone}</a>
        </td></tr></table></td></tr>
      </table>
    </td></tr></table>
  </body></html>`;
  const text = [title, `Reference ${reference}`, intro,
    ...sections.map((section) => [section.title, ...section.fields.map(([label, value]) => `${label}: ${value}`)].join('\n')),
    `${siteConfig.name}\n${siteConfig.address}\n${siteConfig.email} · ${siteConfig.phone}`,
  ].join('\n\n');

  return { subject: `${title} | ${reference}`, html, text };
}
