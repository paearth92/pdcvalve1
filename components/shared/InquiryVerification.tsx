'use client';

import { useEffect, useRef, useState } from 'react';
import { INQUIRY_ACTION } from '@/lib/inquiry-verification';

type Turnstile = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
};

let scriptLoad: Promise<Turnstile> | undefined;
function getTurnstile() {
  const get = () => (window as Window & { turnstile?: Turnstile }).turnstile;
  const loaded = get();
  if (loaded) return Promise.resolve(loaded);
  if (!scriptLoad) {
    scriptLoad = new Promise<Turnstile>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.onload = () => {
        const current = get();
        if (current) resolve(current);
        else { script.remove(); reject(new Error('Verification did not load')); }
      };
      script.onerror = () => { script.remove(); reject(new Error('Verification failed to load')); };
      document.head.appendChild(script);
    }).catch((error) => {
      scriptLoad = undefined;
      throw error;
    });
  }
  return scriptLoad;
}

const sitekey = process.env.NEXT_PUBLIC_PDC_TURNSTILE_SITE_KEY;

export default function InquiryVerification({ onToken }: { onToken: (token: string) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!sitekey) return;
    let active = true;
    let cleanup: (() => void) | undefined;
    const timer = window.setTimeout(() => { if (active) setFailed(true); }, 15000);
    const stopTimer = () => window.clearTimeout(timer);
    getTurnstile().then((turnstile) => {
      if (!active || !container.current) return;
      const id = turnstile.render(container.current, {
        sitekey,
        action: INQUIRY_ACTION,
        appearance: 'always',
        execution: 'render',
        size: 'flexible',
        'response-field': false,
        'refresh-expired': 'auto',
        'refresh-timeout': 'auto',
        callback: (token: string) => { stopTimer(); setFailed(false); onToken(token); },
        'expired-callback': () => onToken(''),
        'timeout-callback': () => { stopTimer(); onToken(''); setFailed(true); },
        'error-callback': () => { stopTimer(); onToken(''); setFailed(true); },
      });
      cleanup = () => turnstile.remove(id);
    }).catch(() => {
      stopTimer();
      if (!active) return;
      onToken('');
      setFailed(true);
    });
    return () => { active = false; stopTimer(); cleanup?.(); };
  }, [onToken, attempt]);

  return (
    <div className="space-y-2">
      <div ref={container} />
      {(!sitekey || failed) && (
        <div role="status" className="text-sm text-red-700">
          Verification is unavailable. Please reload or email <a className="underline" href="mailto:sales@pdcvalve.com">PDC Sales</a>.
          {sitekey && <button type="button" className="ml-2 underline" onClick={() => { setFailed(false); onToken(''); setAttempt(n => n + 1); }}>Try verification again</button>}
        </div>
      )}
    </div>
  );
}
