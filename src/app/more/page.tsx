import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getShellData } from '@/lib/server-data';
import AppShell from '@/components/AppShell';
import MobileMore from '@/components/mobile/MobileMore';

export const dynamic = 'force-dynamic';

export default async function MorePage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  const data = await getShellData(undefined, user, {
    includeProjects: false,
    includeProjectCounts: true,
    includeUsers: false,
    includeUpdates: false,
    includeCalendar: false,
    includeNotifications: true,
  });

  return (
    <AppShell
      user={user}
      activePath="/more"
      pageTitle="IIBC Incubation"
      pageSubtitle="Settings & Tools"
      projects={data.projects}
      counts={data.counts}
      users={data.users}
      userCounts={data.userCounts}
      notifications={data.notifications}
      mobileContent={<MobileMore />}
    />
  );
}
