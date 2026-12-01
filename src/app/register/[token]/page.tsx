import { notFound } from 'next/navigation';
import { getRegistrationLinkByTokenOrId } from '@/lib/services/registration';
import { getActiveMentors } from '@/lib/services/mentors';
import PublicRegistration from '@/components/public/PublicRegistration';
import PublicRegistrationClosed from '@/components/public/PublicRegistrationClosed';

export const dynamic = 'force-dynamic';

export default async function PublicRegisterPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { token } = await params;
  const sp = await searchParams;
  const isPreview = sp?.preview === '1';

  const link = await getRegistrationLinkByTokenOrId(token);
  if (!link) {
    notFound();
  }

  if (!isPreview) {
    if (!link.is_active) {
      return (
        <PublicRegistrationClosed
          errorTitle="Registration Paused"
          errorMessage="This project registration link is currently paused by the IIBC administrator."
        />
      );
    }
    if (link.is_expired) {
      return (
        <PublicRegistrationClosed
          errorTitle="Deadline Passed"
          errorMessage="The submission deadline for this incubation cohort registration has passed."
        />
      );
    }
    if (link.is_full) {
      return (
        <PublicRegistrationClosed
          errorTitle="Capacity Reached"
          errorMessage="The maximum number of submissions for this registration campaign has been reached."
        />
      );
    }
  }

  const mentors = await getActiveMentors().catch(() => []);
  return <PublicRegistration link={link} mentors={mentors} />;
}
