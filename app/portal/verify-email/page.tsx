import Link from 'next/link';
import { EmailCodeForm } from '@/components/portal/EmailCodeForm';
import { Feedback, type PortalSearch } from '@/components/portal/Feedback';
import { AuthShell } from '@/components/portal/Shell';
import { Field, fieldClass, linkClass, Notice, PageHeading } from '@/components/portal/ui';
import { resendSignupCodeAction, verifySignupCodeAction } from '@/lib/portal/actions';
import { portalConfigured } from '@/lib/portal/db';

export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<PortalSearch> }) {
  return (
    <AuthShell branded>
      <PageHeading title="Verify your work email" description="Enter the email address you registered with and the code PDC sent you." />
      <Feedback searchParams={await searchParams} />
      {portalConfigured() ? (
        <>
          <EmailCodeForm action={verifySignupCodeAction} />
          <form action={resendSignupCodeAction} className="grid gap-3 border-t border-[#e2ebe5] pt-4">
            <Field label="Email to resend the code to">
              <input className={fieldClass} type="email" name="email" autoComplete="email" maxLength={254} required />
            </Field>
            <button className={`w-fit text-sm ${linkClass}`} type="submit">Resend signup code</button>
          </form>
        </>
      ) : <Notice error>Email verification is temporarily unavailable.</Notice>}
      <Link className={`w-fit text-sm ${linkClass}`} href="/portal/login">Back to sign in</Link>
    </AuthShell>
  );
}
