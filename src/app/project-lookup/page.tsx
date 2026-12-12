import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getShellData } from '@/lib/server-data';
import AppShell from '@/components/AppShell';
import MobileProjectLookup from '@/components/mobile/MobileProjectLookup';

export const dynamic = 'force-dynamic';

export default async function ProjectLookupPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  const data = await getShellData(undefined, user, {
    includeProjects: true,
    includeProjectCounts: true,
    includeUsers: false,
    includeUpdates: false,
    includeCalendar: false,
    includeNotifications: true,
  });

  return (
    <AppShell
      user={user}
      activePath="/project-lookup"
      pageTitle="Project ID"
      pageSubtitle="Lookup Project by ID"
      projects={data.projects}
      counts={data.counts}
      users={data.users}
      userCounts={data.userCounts}
      notifications={data.notifications}
      mobileContent={<MobileProjectLookup user={user} />}
    />
  );
}
