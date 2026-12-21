# Public inquiry spam protection

- Create a **Managed** Turnstile widget under PDC's own Cloudflare account. Allow only the production site hosts for the production widget. Create a separate widget for the controlled preview host. Turnstile does not require moving DNS.
- Set `NEXT_PUBLIC_PDC_TURNSTILE_SITE_KEY` and server-only `PDC_TURNSTILE_SECRET_KEY` in the matching hosting environments. Set `PDC_TURNSTILE_HOSTNAMES` to the exact hostnames accepted in that environment. Rebuild after setting the public key.
- Do not promote an unconfigured build: the forms intentionally refuse to send mail when verification is unavailable. The pages retain the direct PDC Sales email alternative. Scope any firewall rate limit to POST /api/inquiries, initially in log mode with a generous per-IP limit.
- Preview checklist: use a QA-only mail sink/account; complete Contact Us and Request a Quote with a small valid attachment; verify Sales and customer receipt paths in the test inbox; reject missing/expired tokens before any mail; repeat in a mobile viewport and retry after a verification error. Unit tests use `node --test tests/inquiry-verification.test.mjs` on Node 24.
