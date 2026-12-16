import Link from 'next/link';
import { EmailCodeForm } from '@/components/portal/EmailCodeForm';
import { Feedback, type PortalSearch } from '@/components/portal/Feedback';
import { AuthShell } from '@/components/portal/Shell';
import { linkClass, Notice, PageHeading } from '@/components/portal/ui';
import { verifyRecoveryCodeAction } from '@/lib/portal/actions';
import { portalConfigured } from '@/lib/portal/db';
import { portalRecoveryEnabled } from '@/lib/portal/recovery';

export default async function VerifyRecoveryPage({ searchParams }: { searchParams: Promise<PortalSearch> }) {
  return (
    <AuthShell branded>
      <PageHeading title="Verify your reset code" description="Enter your work email and the code PDC sent you to reset your password." />
      <Feedback searchParams={await searchParams} />
      {portalConfigured() && portalRecoveryEnabled() ? (
        <EmailCodeForm action={verifyRecoveryCodeAction} />
      ) : <Notice error>Password recovery is temporarily unavailable.</Notice>}
      <Link className={`w-fit text-sm ${linkClass}`} href="/portal/forgot-password">Request a new code</Link>
    </AuthShell>
  );
}
