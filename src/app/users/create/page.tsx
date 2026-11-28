import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getShellData } from '@/lib/server-data';
import AppShell from '@/components/AppShell';
import MobileUserCreate from '@/components/mobile/MobileUserCreate';

export const dynamic = 'force-dynamic';

export default async function UsersCreatePage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  const data = await getShellData();

  return (
    <AppShell
      user={user}
      activePath="/users/create"
      pageTitle="Add New User"
      pageSubtitle="IIBC Directory"
      projects={data.projects}
      counts={data.counts}
      users={data.users}
      userCounts={data.userCounts}
      notifications={data.notifications}
      mobileContent={<MobileUserCreate />}
    />
  );
}
