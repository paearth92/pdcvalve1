'use client';

import Script from 'next/script';
import { useEffect, useRef, useState } from 'react';
import { INQUIRY_ACTION } from '@/lib/inquiry-verification';

type Turnstile = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
};

const sitekey = process.env.NEXT_PUBLIC_PDC_TURNSTILE_SITE_KEY;

export default function InquiryVerification({ onToken }: { onToken: (token: string) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!ready || !sitekey || !container.current) return;
    const turnstile = (window as Window & { turnstile?: Turnstile }).turnstile;
    if (!turnstile) { setFailed(true); return; }
    try {
      const id = turnstile.render(container.current, {
        sitekey,
        action: INQUIRY_ACTION,
        appearance: 'interaction-only',
        size: 'flexible',
        'response-field': false,
        'refresh-expired': 'auto',
        'refresh-timeout': 'auto',
        callback: (token: string) => { setFailed(false); onToken(token); },
        'expired-callback': () => onToken(''),
        'timeout-callback': () => { onToken(''); setFailed(true); },
        'error-callback': () => { onToken(''); setFailed(true); },
      });
      return () => turnstile.remove(id);
    } catch {
      onToken('');
      setFailed(true);
    }
  }, [ready, onToken, attempt]);

  return (
    <div className="space-y-2">
      {sitekey && <Script id="pdc-turnstile" src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive" onReady={() => setReady(true)} onError={() => setFailed(true)} />}
      <div ref={container} />
      {(!sitekey || failed) && (
        <div role="status" className="text-sm text-red-700">
          Verification is unavailable. Please reload or email <a className="underline" href="mailto:sales@pdcvalve.com">PDC Sales</a>.
          {sitekey && ready && <button type="button" className="ml-2 underline" onClick={() => { setFailed(false); onToken(''); setAttempt(n => n + 1); }}>Try verification again</button>}
        </div>
      )}
    </div>
  );
}
