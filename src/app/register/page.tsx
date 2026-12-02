import { redirect } from 'next/navigation';
import { listRegistrationLinks } from '@/lib/services/registration';
import PublicRegistrationClosed from '@/components/public/PublicRegistrationClosed';

export const dynamic = 'force-dynamic';

export default async function RegisterIndexPage() {
  const links = await listRegistrationLinks().catch(() => []);
  const active = links.find((l) => l.is_active === 1 && !l.is_expired && !l.is_full) || links[0];

  if (active?.secure_token) {
    redirect(`/register/${active.secure_token}`);
  }

  return (
    <PublicRegistrationClosed
      errorTitle="No Active Registration Campaign"
      errorMessage="There is currently no active student project registration campaign. Please request a valid link from the IIBC administrator."
    />
  );
}
